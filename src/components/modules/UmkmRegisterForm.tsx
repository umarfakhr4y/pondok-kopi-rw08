"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Store, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

const UMKM_CATEGORIES = [
  "Kuliner",
  "Jasa & Servis",
  "Fashion & Jahit",
  "Toko Kelontong / Sembako",
  "Kesehatan & Kecantikan",
  "Pendidikan / Les Privat",
  "Lainnya",
];

export function UmkmRegisterForm({
  profile,
  rtList,
}: {
  profile: Profile;
  rtList: string[];
}) {
  const router = useRouter();
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState(UMKM_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [ownerName, setOwnerName] = useState(profile.full_name ?? "");
  const [whatsapp, setWhatsapp] = useState(profile.phone ?? "");
  const [rtNumber, setRtNumber] = useState(profile.rt_number ?? rtList[0] ?? "01");
  const [address, setAddress] = useState(profile.house_address ?? "");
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
        const path = `umkm/${profile.id}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("public-assets")
          .upload(path, photo, { upsert: false });

        if (upErr) throw new Error(`Gagal upload foto: ${upErr.message}`);
        const { data: pub } = supabase.storage
          .from("public-assets")
          .getPublicUrl(path);
        photoUrl = pub.publicUrl;
      }

      const { error: insertErr } = await supabase.from("umkm_listings").insert({
        user_id: profile.id,
        business_name: businessName.trim(),
        category,
        description: description.trim(),
        price_range: priceRange.trim() || null,
        owner_name: ownerName.trim(),
        whatsapp: whatsapp.trim(),
        rt_number: rtNumber,
        address: address.trim() || null,
        photo_url: photoUrl,
        status: "pending",
      });

      if (insertErr) throw new Error(insertErr.message);

      router.push("/akun?tab=umkm&created=umkm");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mendaftarkan usaha.");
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
            Nama Usaha / Jasa
          </label>
          <input
            type="text"
            required
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Contoh: Dapur Kue Bu Rina"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Kategori
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          >
            {UMKM_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Deskripsi Produk / Layanan
        </label>
        <textarea
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan produk atau jasa yang ditawarkan..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Kisaran Harga (Opsional)
          </label>
          <input
            type="text"
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            placeholder="Contoh: Rp 15.000 - Rp 50.000"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Nama Pemilik
          </label>
          <input
            type="text"
            required
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            WhatsApp Pemesanan
          </label>
          <input
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>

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

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Alamat Singkat
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          Foto Produk / Spanduk Usaha (Opsional)
        </label>
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:bg-slate-100">
          <Upload className="h-5 w-5 text-slate-500" />
          <span className="mt-1 text-xs font-medium text-slate-700">
            {photo ? photo.name : "Pilih foto usaha"}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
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
          <Store className="h-4 w-4" />
        )}
        Kirim Pendaftaran UMKM
      </button>
    </form>
  );
}
