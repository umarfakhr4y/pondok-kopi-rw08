"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileText, Loader2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { generateTicketCode } from "@/lib/utils";
import type { LetterType, Profile } from "@/lib/types";

export function LetterRequestForm({
  profile,
  letterTypes,
  rtList,
}: {
  profile: Profile;
  letterTypes: LetterType[];
  rtList: string[];
}) {
  const router = useRouter();
  const [letterTypeId, setLetterTypeId] = useState(letterTypes[0]?.id ?? "");
  const [applicantName, setApplicantName] = useState(profile.full_name ?? "");
  const [applicantPhone, setApplicantPhone] = useState(profile.phone ?? "");
  const [rtNumber, setRtNumber] = useState(profile.rt_number ?? rtList[0] ?? "01");
  const [address, setAddress] = useState(profile.house_address ?? "");
  const [purpose, setPurpose] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedType = letterTypes.find((lt) => lt.id === letterTypeId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!letterTypeId) {
      setError("Pilih jenis surat terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const uploadedPaths: string[] = [];

      if (files && files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const ext = file.name.split(".").pop() || "jpg";
          const path = `${profile.id}/${Date.now()}-${i}.${ext}`;
          const { error: uploadError } = await supabase.storage
            .from("private-documents")
            .upload(path, file, { upsert: false });

          if (uploadError) {
            throw new Error(`Gagal mengunggah dokumen: ${uploadError.message}`);
          }
          uploadedPaths.push(path);
        }
      }

      const ticketCode = generateTicketCode("SRT");
      const { error: insertError } = await supabase
        .from("letter_requests")
        .insert({
          ticket_code: ticketCode,
          user_id: profile.id,
          letter_type_id: letterTypeId,
          applicant_name: applicantName.trim(),
          applicant_phone: applicantPhone.trim(),
          rt_number: rtNumber,
          address: address.trim(),
          purpose: purpose.trim(),
          attachment_paths: uploadedPaths,
          status: "pending",
        });

      if (insertError) {
        throw new Error(insertError.message);
      }

      router.push(`/akun?tab=surat&created=${encodeURIComponent(ticketCode)}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim permohonan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          Jenis Surat Pengantar
        </label>
        <select
          required
          value={letterTypeId}
          onChange={(e) => setLetterTypeId(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        >
          {letterTypes.map((lt) => (
            <option key={lt.id} value={lt.id}>
              {lt.name}
            </option>
          ))}
        </select>
      </div>

      {selectedType && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
          {selectedType.description && (
            <p className="text-xs text-slate-700">{selectedType.description}</p>
          )}
          {selectedType.requirements.length > 0 && (
            <div>
              <p className="text-xs font-bold text-emerald-900">
                Persyaratan Dokumen:
              </p>
              <ul className="mt-1 space-y-1 text-xs text-emerald-800">
                {selectedType.requirements.map((req) => (
                  <li key={req} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Nama Pemohon
          </label>
          <input
            type="text"
            required
            value={applicantName}
            onChange={(e) => setApplicantName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            No. HP / WhatsApp
          </label>
          <input
            type="tel"
            required
            value={applicantPhone}
            onChange={(e) => setApplicantPhone(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            RT
          </label>
          <select
            value={rtNumber}
            onChange={(e) => setRtNumber(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            {rtList.map((rt) => (
              <option key={rt} value={rt}>
                RT {rt}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Alamat Lengkap di RW 08
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Keperluan / Keterangan Tambahan
        </label>
        <textarea
          required
          rows={3}
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="Contoh: Untuk pengurusan perpanjangan KTP / persyaratan melamar kerja..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          Unggah Lampiran Persyaratan (KTP / KK — Tersimpan Privat)
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:bg-slate-100">
          <Upload className="h-5 w-5 text-slate-500" />
          <span className="mt-1 text-xs font-medium text-slate-700">
            {files && files.length > 0
              ? `${files.length} file dipilih`
              : "Pilih foto KTP / KK / PDF pendukung (maks. 3 file)"}
          </span>
          <input
            type="file"
            multiple
            accept="image/*,.pdf"
            onChange={(e) => setFiles(e.target.files)}
            className="hidden"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <FileText className="h-4 w-4" />
        )}
        Kirim Pengajuan Surat
      </button>
    </form>
  );
}
