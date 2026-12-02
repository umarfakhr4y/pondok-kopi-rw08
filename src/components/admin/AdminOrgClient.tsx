"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction, uploadPublicAsset } from "@/lib/admin-client";
import { ORG_CATEGORY_LABELS } from "@/lib/utils";
import type { OrgCategory, OrganizationMember, Profile } from "@/lib/types";

const CATEGORY_OPTIONS: OrgCategory[] = [
  "rw",
  "rt",
  "karang_taruna",
  "pkk",
  "posyandu",
  "dkm",
  "security",
];

export function AdminOrgClient({
  members,
  adminProfile,
}: {
  members: OrganizationMember[];
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [filterCat, setFilterCat] = useState<"all" | OrgCategory>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [category, setCategory] = useState<OrgCategory>("rw");
  const [name, setName] = useState("");
  const [position, setPosition] = useState("");
  const [rtScope, setRtScope] = useState("RW 08");
  const [period, setPeriod] = useState("2024 - 2029");
  const [phone, setPhone] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setCategory("rw");
    setName("");
    setPosition("");
    setRtScope("RW 08");
    setPeriod("2024 - 2029");
    setPhone("");
    setPhotoUrl("");
    setDisplayOrder(1);
    setIsActive(true);
    setError(null);
  };

  const openCreate = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (m: OrganizationMember) => {
    setEditingId(m.id);
    setCategory(m.category);
    setName(m.name);
    setPosition(m.position);
    setRtScope(m.rt_scope ?? "");
    setPeriod(m.period ?? "");
    setPhone(m.phone ?? "");
    setPhotoUrl(m.photo_url ?? "");
    setDisplayOrder(m.display_order);
    setIsActive(m.is_active);
    setError(null);
    setShowForm(true);
  };

  const handleUploadPhoto = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadPublicAsset("org", file);
      setPhotoUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal upload foto.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      const payload = {
        category,
        name: name.trim(),
        position: position.trim(),
        rt_scope: rtScope.trim() || null,
        period: period.trim() || null,
        phone: phone.trim() || null,
        photo_url: photoUrl.trim() || null,
        display_order: Number(displayOrder) || 0,
        is_active: isActive,
      };

      if (editingId) {
        const { error: err } = await supabase
          .from("organization_members")
          .update(payload)
          .eq("id", editingId);
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "update",
          entityType: "organization_members",
          entityId: editingId,
          details: { name: payload.name },
        });
      } else {
        const { data, error: err } = await supabase
          .from("organization_members")
          .insert(payload)
          .select("id")
          .single();
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "create",
          entityType: "organization_members",
          entityId: data?.id,
          details: { name: payload.name },
        });
      }

      setShowForm(false);
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (m: OrganizationMember) => {
    if (!confirm(`Hapus pengurus "${m.name}"?`)) return;
    const supabase = createClient();
    await supabase.from("organization_members").delete().eq("id", m.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "delete",
      entityType: "organization_members",
      entityId: m.id,
      details: { name: m.name },
    });
    router.refresh();
  };

  const visible =
    filterCat === "all"
      ? members
      : members.filter((m) => m.category === filterCat);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value as "all" | OrgCategory)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="all">Semua Lembaga ({members.length})</option>
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {ORG_CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Tambah Pengurus
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {editingId ? "Edit Pengurus" : "Tambah Pengurus Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Lembaga / Unsur
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as OrgCategory)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {ORG_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Jabatan
              </label>
              <input
                type="text"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Contoh: Ketua RT 01"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Wilayah / Lingkup
              </label>
              <input
                type="text"
                value={rtScope}
                onChange={(e) => setRtScope(e.target.value)}
                placeholder="RT 01 / RW 08"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Masa Bakti
              </label>
              <input
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                No. HP / WhatsApp
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="62812..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Foto (Upload)
              </label>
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
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Urutan Tampil
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Tampilkan aktif di portal publik
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {editingId ? "Simpan Perubahan" : "Tambah Pengurus"}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {visible.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            Belum ada data pengurus.
          </p>
        ) : (
          visible.map((m) => (
            <div
              key={m.id}
              className="p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                    {ORG_CATEGORY_LABELS[m.category]}
                  </span>
                  {!m.is_active && (
                    <span className="rounded bg-rose-100 px-2 py-0.5 font-semibold text-rose-700">
                      Nonaktif
                    </span>
                  )}
                </div>
                <p className="mt-1 font-bold text-sm text-slate-900 truncate">
                  {m.name}
                </p>
                <p className="text-xs text-slate-500">
                  {m.position} {m.rt_scope ? `• ${m.rt_scope}` : ""}{" "}
                  {m.phone ? `• ${m.phone}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(m)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  aria-label="Edit"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(m)}
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                  aria-label="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
