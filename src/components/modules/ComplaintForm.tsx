"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Megaphone, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { generateTicketCode } from "@/lib/utils";
import type { Profile } from "@/lib/types";

const COMPLAINT_CATEGORIES = [
  "Penerangan Jalan",
  "Kebersihan & Sampah",
  "Saluran Air / Drainase",
  "Keamanan & Ketertiban",
  "Fasilitas Umum",
  "Lainnya",
];

export function ComplaintForm({
  profile,
  rtList,
}: {
  profile: Profile;
  rtList: string[];
}) {
  const router = useRouter();
  const [category, setCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [rtNumber, setRtNumber] = useState(profile.rt_number ?? rtList[0] ?? "01");
  const [isPublic, setIsPublic] = useState(true);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      let photoUrl: string | null = null;

      if (photo) {
        const ext = photo.name.split(".").pop() || "jpg";
        const path = `complaints/${profile.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("public-assets")
          .upload(path, photo, { upsert: false });

        if (uploadErr) {
          throw new Error(`Gagal upload foto: ${uploadErr.message}`);
        }

        const { data: pub } = supabase.storage
          .from("public-assets")
          .getPublicUrl(path);
        photoUrl = pub.publicUrl;
      }

      const ticketCode = generateTicketCode("ADU");
      const { error: insertErr } = await supabase.from("complaints").insert({
        ticket_code: ticketCode,
        user_id: profile.id,
        category,
        title: title.trim(),
        description: description.trim(),
        location: location.trim(),
        rt_number: rtNumber,
        photo_url: photoUrl,
        is_public: isPublic,
        is_anonymous: isAnonymous,
        status: "open",
      });

      if (insertErr) {
        throw new Error(insertErr.message);
      }

      router.push(`/akun?tab=pengaduan&created=${encodeURIComponent(ticketCode)}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim pengaduan.");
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

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Kategori Laporan
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            {COMPLAINT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Wilayah RT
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
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Judul Singkat Laporan
        </label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh: Lampu jalan mati di depan Blok C"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Lokasi Spesifik
        </label>
        <input
          type="text"
          required
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Contoh: Pertigaan Gang Melati RT 02"
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Detail Keluhan / Aspirasi
        </label>
        <textarea
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan kondisi yang terjadi..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          Foto Kondisi (Opsional)
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:bg-slate-100">
          <Upload className="h-5 w-5 text-slate-500" />
          <span className="mt-1 text-xs font-medium text-slate-700">
            {photo ? photo.name : "Pilih foto lokasi atau kondisi"}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>
      </div>

      <div className="space-y-2 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-700"
          />
          <span className="text-slate-700">
            Tampilkan laporan di papan transparansi aduan warga
          </span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-emerald-700"
          />
          <span className="text-slate-700">
            Sembunyikan nama saya di daftar publik (Anonim)
          </span>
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
          <Megaphone className="h-4 w-4" />
        )}
        Kirim Laporan Warga
      </button>
    </form>
  );
}
