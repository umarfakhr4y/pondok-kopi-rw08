"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction, uploadPublicAsset } from "@/lib/admin-client";
import { COMPLAINT_STATUS_META, cn, formatDate } from "@/lib/utils";
import type { Complaint, ComplaintStatus, Profile } from "@/lib/types";

export function AdminComplaintsClient({
  complaints,
  adminProfile,
}: {
  complaints: Complaint[];
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [status, setStatus] = useState<ComplaintStatus>("open");
  const [adminResponse, setAdminResponse] = useState("");
  const [resolutionPhoto, setResolutionPhoto] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const openManage = (c: Complaint) => {
    setSelected(c);
    setStatus(c.status);
    setAdminResponse(c.admin_response ?? "");
    setResolutionPhoto(c.resolution_photo_url ?? "");
  };

  const handleUploadResolution = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadPublicAsset("complaints/resolutions", file);
      setResolutionPhoto(url);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal unggah foto.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("complaints")
      .update({
        status,
        admin_response: adminResponse.trim() || null,
        resolution_photo_url: resolutionPhoto.trim() || null,
        processed_by: adminProfile.id,
      })
      .eq("id", selected.id);

    setSaving(false);
    if (error) {
      alert(error.message);
      return;
    }

    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "update",
      entityType: "complaints",
      entityId: selected.id,
      details: { ticket_code: selected.ticket_code, status },
    });

    setSelected(null);
    router.refresh();
  };

  const handleDelete = async (c: Complaint) => {
    if (!confirm(`Hapus pengaduan ${c.ticket_code}?`)) return;
    const supabase = createClient();
    await supabase.from("complaints").delete().eq("id", c.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "delete",
      entityType: "complaints",
      entityId: c.id,
      details: { ticket_code: c.ticket_code },
    });
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {selected && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              Tindak Lanjut: {selected.ticket_code}
            </h2>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
            <p className="font-bold text-slate-900">{selected.title}</p>
            <p className="text-slate-600">{selected.description}</p>
            <p className="text-slate-500">
              Lokasi: {selected.location} (RT {selected.rt_number ?? "-"})
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Status Penanganan
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="open">Diterima</option>
                <option value="in_progress">Dalam Penanganan</option>
                <option value="resolved">Selesai</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Foto Bukti Tindak Lanjut (Opsional)
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <Upload className="h-3.5 w-3.5" />
                {uploading
                  ? "Mengunggah..."
                  : resolutionPhoto
                    ? "Ganti Foto Bukti"
                    : "Upload Foto"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadResolution(f);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Tanggapan Pengurus
            </label>
            <textarea
              rows={3}
              value={adminResponse}
              onChange={(e) => setAdminResponse(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Simpan Tindak Lanjut
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {complaints.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            Belum ada pengaduan warga.
          </p>
        ) : (
          complaints.map((c) => {
            const meta = COMPLAINT_STATUS_META[c.status];
            return (
              <div
                key={c.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-slate-500">
                      {c.ticket_code} • {c.category}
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
                      {formatDate(c.created_at)}
                    </span>
                  </div>
                  <p className="font-bold text-sm text-slate-900">{c.title}</p>
                  <p className="text-xs text-slate-600 line-clamp-1">
                    {c.location}
                  </p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openManage(c)}
                    className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Tindak Lanjut
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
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
  );
}
