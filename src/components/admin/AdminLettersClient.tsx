"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Edit2,
  Eye,
  FileDown,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction } from "@/lib/admin-client";
import { LETTER_STATUS_META, cn, formatDate } from "@/lib/utils";
import type {
  LetterRequest,
  LetterStatus,
  LetterType,
  Profile,
} from "@/lib/types";

export function AdminLettersClient({
  requests,
  letterTypes,
  adminProfile,
}: {
  requests: LetterRequest[];
  letterTypes: LetterType[];
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"requests" | "types">("requests");

  // State proses permohonan
  const [selectedReq, setSelectedReq] = useState<LetterRequest | null>(null);
  const [status, setStatus] = useState<LetterStatus>("pending");
  const [adminNote, setAdminNote] = useState("");
  const [resultFilePath, setResultFilePath] = useState("");
  const [uploadingResult, setUploadingResult] = useState(false);
  const [savingReq, setSavingReq] = useState(false);

  // State CRUD jenis surat
  const [showTypeForm, setShowTypeForm] = useState(false);
  const [editingTypeId, setEditingTypeId] = useState<string | null>(null);
  const [typeName, setTypeName] = useState("");
  const [typeDesc, setTypeDesc] = useState("");
  const [typeReqs, setTypeReqs] = useState("");
  const [typeActive, setTypeActive] = useState(true);
  const [savingType, setSavingType] = useState(false);

  const openProcess = (req: LetterRequest) => {
    setSelectedReq(req);
    setStatus(req.status);
    setAdminNote(req.admin_note ?? "");
    setResultFilePath(req.result_file_path ?? "");
  };

  const viewPrivateFile = async (path: string) => {
    const res = await fetch(
      `/api/files/signed-url?path=${encodeURIComponent(path)}`
    );
    const data = await res.json();
    if (data.url) {
      window.open(data.url, "_blank", "noopener,noreferrer");
    }
  };

  const handleUploadResultPdf = async (file: File) => {
    if (!selectedReq) return;
    setUploadingResult(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop() || "pdf";
      const path = `results/${selectedReq.user_id}/${selectedReq.ticket_code}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("private-documents")
        .upload(path, file, { upsert: true });

      if (error) throw new Error(error.message);
      setResultFilePath(path);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal unggah file surat.");
    } finally {
      setUploadingResult(false);
    }
  };

  const handleSaveRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReq) return;
    setSavingReq(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("letter_requests")
      .update({
        status,
        admin_note: adminNote.trim() || null,
        result_file_path: resultFilePath.trim() || null,
        processed_by: adminProfile.id,
      })
      .eq("id", selectedReq.id);

    setSavingReq(false);
    if (error) {
      alert(error.message);
      return;
    }

    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "update",
      entityType: "letter_requests",
      entityId: selectedReq.id,
      details: { ticket_code: selectedReq.ticket_code, status },
    });

    setSelectedReq(null);
    router.refresh();
  };

  const handleDeleteRequest = async (req: LetterRequest) => {
    if (!confirm(`Hapus permohonan tiket ${req.ticket_code}?`)) return;
    const supabase = createClient();
    await supabase.from("letter_requests").delete().eq("id", req.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "delete",
      entityType: "letter_requests",
      entityId: req.id,
      details: { ticket_code: req.ticket_code },
    });
    router.refresh();
  };

  // Master Jenis Surat Handlers
  const openEditType = (lt: LetterType) => {
    setEditingTypeId(lt.id);
    setTypeName(lt.name);
    setTypeDesc(lt.description ?? "");
    setTypeReqs((lt.requirements ?? []).join("\n"));
    setTypeActive(lt.is_active);
    setShowTypeForm(true);
  };

  const handleSaveType = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingType(true);
    const supabase = createClient();
    const payload = {
      name: typeName.trim(),
      description: typeDesc.trim() || null,
      requirements: typeReqs
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      is_active: typeActive,
    };

    if (editingTypeId) {
      await supabase
        .from("letter_types")
        .update(payload)
        .eq("id", editingTypeId);
    } else {
      await supabase.from("letter_types").insert(payload);
    }

    setSavingType(false);
    setShowTypeForm(false);
    setEditingTypeId(null);
    router.refresh();
  };

  const handleDeleteType = async (lt: LetterType) => {
    if (
      !confirm(
        `Hapus jenis surat "${lt.name}"? (Akan gagal jika sudah dipakai pada permohonan warga)`
      )
    )
      return;
    const supabase = createClient();
    const { error } = await supabase
      .from("letter_types")
      .delete()
      .eq("id", lt.id);
    if (error) alert("Jenis surat sudah memiliki riwayat pengajuan, nonaktifkan saja jika tidak dipakai.");
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("requests")}
          className={cn(
            "rounded-xl px-4 py-2 text-xs font-semibold border",
            tab === "requests"
              ? "bg-emerald-700 text-white border-emerald-700"
              : "bg-white text-slate-600 border-slate-200"
          )}
        >
          Permohonan Warga ({requests.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("types")}
          className={cn(
            "rounded-xl px-4 py-2 text-xs font-semibold border",
            tab === "types"
              ? "bg-emerald-700 text-white border-emerald-700"
              : "bg-white text-slate-600 border-slate-200"
          )}
        >
          Master Jenis Surat ({letterTypes.length})
        </button>
      </div>

      {tab === "requests" && (
        <div className="space-y-4">
          {selectedReq && (
            <form
              onSubmit={handleSaveRequest}
              className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900">
                  Proses Permohonan: {selectedReq.ticket_code}
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedReq(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 text-xs space-y-1">
                <p>
                  <strong>Pemohon:</strong> {selectedReq.applicant_name} (RT{" "}
                  {selectedReq.rt_number}) • {selectedReq.applicant_phone}
                </p>
                <p>
                  <strong>Alamat:</strong> {selectedReq.address}
                </p>
                <p>
                  <strong>Keperluan:</strong> {selectedReq.purpose}
                </p>
                {selectedReq.attachment_paths?.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-2">
                    {selectedReq.attachment_paths.map((p, idx) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => viewPrivateFile(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Lihat Lampiran {idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Status Permohonan
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as LetterStatus)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="pending">Menunggu Verifikasi</option>
                    <option value="processing">Sedang Diproses</option>
                    <option value="ready">Siap Diambil / Unduh</option>
                    <option value="completed">Selesai</option>
                    <option value="rejected">Ditolak</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Unggah File Surat Jadi (PDF/Gambar Privat)
                  </label>
                  <div className="flex gap-2">
                    <label className="flex-1 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingResult
                        ? "Mengunggah..."
                        : resultFilePath
                          ? "Ganti File Hasil"
                          : "Upload Surat PDF"}
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleUploadResultPdf(f);
                        }}
                      />
                    </label>
                    {resultFilePath && (
                      <button
                        type="button"
                        onClick={() => viewPrivateFile(resultFilePath)}
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"
                      >
                        <FileDown className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Catatan Admin untuk Warga
                </label>
                <textarea
                  rows={2}
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder="Contoh: Surat dapat diambil di Sekretariat RW pukul 19.00 atau diunduh langsung."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingReq}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                {savingReq && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Simpan Status Permohonan
              </button>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {requests.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">
                Belum ada pengajuan surat dari warga.
              </p>
            ) : (
              requests.map((req) => {
                const meta = LETTER_STATUS_META[req.status];
                return (
                  <div
                    key={req.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-600">
                          {req.ticket_code}
                        </span>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 font-semibold",
                            meta.className
                          )}
                        >
                          {meta.label}
                        </span>
                        <span className="text-slate-400">
                          {formatDate(req.created_at, true)}
                        </span>
                      </div>
                      <p className="font-bold text-sm text-slate-900">
                        {req.letter_types?.name ?? "Surat"} — {req.applicant_name}{" "}
                        (RT {req.rt_number})
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-1">
                        {req.purpose}
                      </p>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openProcess(req)}
                        className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Proses
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRequest(req)}
                        className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === "types" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setEditingTypeId(null);
                setTypeName("");
                setTypeDesc("");
                setTypeReqs("");
                setTypeActive(true);
                setShowTypeForm(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" />
              Tambah Jenis Surat
            </button>
          </div>

          {showTypeForm && (
            <form
              onSubmit={handleSaveType}
              className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-900">
                  {editingTypeId ? "Edit Jenis Surat" : "Tambah Jenis Surat"}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowTypeForm(false)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Surat
                </label>
                <input
                  type="text"
                  required
                  value={typeName}
                  onChange={(e) => setTypeName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Deskripsi
                </label>
                <input
                  type="text"
                  value={typeDesc}
                  onChange={(e) => setTypeDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Persyaratan (1 syarat per baris)
                </label>
                <textarea
                  rows={3}
                  value={typeReqs}
                  onChange={(e) => setTypeReqs(e.target.value)}
                  placeholder={"Foto KTP pemohon\nFoto Kartu Keluarga (KK)"}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={typeActive}
                  onChange={(e) => setTypeActive(e.target.checked)}
                  className="h-4 w-4 rounded"
                />
                Aktif untuk dipilih warga
              </label>
              <button
                type="submit"
                disabled={savingType}
                className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white"
              >
                {savingType ? "Menyimpan..." : "Simpan Jenis Surat"}
              </button>
            </form>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {letterTypes.map((lt) => (
              <div
                key={lt.id}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-sm text-slate-900">
                    {lt.name}{" "}
                    {!lt.is_active && (
                      <span className="ml-1 rounded bg-slate-200 px-2 py-0.5 text-[10px] text-slate-700">
                        Nonaktif
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">{lt.description}</p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditType(lt)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteType(lt)}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
