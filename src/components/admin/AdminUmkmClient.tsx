"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Edit2, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction, uploadPublicAsset } from "@/lib/admin-client";
import { UMKM_STATUS_META, cn } from "@/lib/utils";
import type { Profile, UmkmListing, UmkmStatus } from "@/lib/types";

export function AdminUmkmClient({
  items,
  adminProfile,
}: {
  items: UmkmListing[];
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("Kuliner");
  const [description, setDescription] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [rtNumber, setRtNumber] = useState("01");
  const [address, setAddress] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [status, setStatus] = useState<UmkmStatus>("approved");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setBusinessName("");
    setCategory("Kuliner");
    setDescription("");
    setPriceRange("");
    setOwnerName("");
    setWhatsapp("");
    setRtNumber("01");
    setAddress("");
    setPhotoUrl("");
    setStatus("approved");
  };

  const openEdit = (u: UmkmListing) => {
    setEditingId(u.id);
    setBusinessName(u.business_name);
    setCategory(u.category);
    setDescription(u.description);
    setPriceRange(u.price_range ?? "");
    setOwnerName(u.owner_name);
    setWhatsapp(u.whatsapp);
    setRtNumber(u.rt_number);
    setAddress(u.address ?? "");
    setPhotoUrl(u.photo_url ?? "");
    setStatus(u.status);
    setShowForm(true);
  };

  const handleUploadPhoto = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadPublicAsset("umkm/admin", file);
      setPhotoUrl(url);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const payload = {
      business_name: businessName.trim(),
      category: category.trim(),
      description: description.trim(),
      price_range: priceRange.trim() || null,
      owner_name: ownerName.trim(),
      whatsapp: whatsapp.trim(),
      rt_number: rtNumber.trim(),
      address: address.trim() || null,
      photo_url: photoUrl.trim() || null,
      status,
    };

    if (editingId) {
      await supabase.from("umkm_listings").update(payload).eq("id", editingId);
      await logAdminAction({
        actorId: adminProfile.id,
        actorName: adminProfile.full_name,
        action: "update",
        entityType: "umkm_listings",
        entityId: editingId,
        details: { business_name: payload.business_name, status },
      });
    } else {
      const { data } = await supabase
        .from("umkm_listings")
        .insert({ ...payload, user_id: adminProfile.id })
        .select("id")
        .single();
      await logAdminAction({
        actorId: adminProfile.id,
        actorName: adminProfile.full_name,
        action: "create",
        entityType: "umkm_listings",
        entityId: data?.id,
        details: { business_name: payload.business_name },
      });
    }

    setSaving(false);
    setShowForm(false);
    resetForm();
    router.refresh();
  };

  const quickStatus = async (u: UmkmListing, nextStatus: UmkmStatus) => {
    const supabase = createClient();
    await supabase
      .from("umkm_listings")
      .update({ status: nextStatus })
      .eq("id", u.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "moderate",
      entityType: "umkm_listings",
      entityId: u.id,
      details: { business_name: u.business_name, status: nextStatus },
    });
    router.refresh();
  };

  const handleDelete = async (u: UmkmListing) => {
    if (!confirm(`Hapus UMKM "${u.business_name}"?`)) return;
    const supabase = createClient();
    await supabase.from("umkm_listings").delete().eq("id", u.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "delete",
      entityType: "umkm_listings",
      entityId: u.id,
      details: { business_name: u.business_name },
    });
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Tambah UMKM
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {editingId ? "Edit Data UMKM" : "Tambah UMKM Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Nama Usaha"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Kategori"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as UmkmStatus)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="approved">Tayang (Approved)</option>
              <option value="pending">Menunggu Moderasi</option>
              <option value="rejected">Ditolak</option>
            </select>
          </div>

          <textarea
            required
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Deskripsi produk/jasa"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />

          <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Pemilik"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="WhatsApp (628...)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={rtNumber}
              onChange={(e) => setRtNumber(e.target.value)}
              placeholder="RT (01)"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              placeholder="Kisaran Harga"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Alamat singkat"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Mengunggah..." : photoUrl ? "Ganti Foto" : "Upload Foto"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadPhoto(f);
                }}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Simpan Data UMKM
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {items.map((u) => {
          const meta = UMKM_STATUS_META[u.status];
          return (
            <div
              key={u.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    {u.category} • RT {u.rt_number}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 font-semibold",
                      meta.className
                    )}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="font-bold text-sm text-slate-900">
                  {u.business_name}
                </p>
                <p className="text-xs text-slate-500">
                  {u.owner_name} • WA: {u.whatsapp}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 shrink-0">
                {u.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => quickStatus(u, "approved")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Setujui
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(u)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(u)}
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
