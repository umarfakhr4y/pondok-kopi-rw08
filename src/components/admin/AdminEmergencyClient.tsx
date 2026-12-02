"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Loader2, Plus, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction } from "@/lib/admin-client";
import type { EmergencyContact, Profile } from "@/lib/types";

export function AdminEmergencyClient({
  contacts,
  adminProfile,
}: {
  contacts: EmergencyContact[];
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Keamanan RW");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [description, setDescription] = useState("");
  const [is24h, setIs24h] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setCategory("Keamanan RW");
    setPhone("");
    setWhatsapp("");
    setDescription("");
    setIs24h(true);
    setDisplayOrder(1);
    setIsActive(true);
    setError(null);
  };

  const openEdit = (c: EmergencyContact) => {
    setEditingId(c.id);
    setName(c.name);
    setCategory(c.category);
    setPhone(c.phone);
    setWhatsapp(c.whatsapp ?? "");
    setDescription(c.description ?? "");
    setIs24h(c.is_24h);
    setDisplayOrder(c.display_order);
    setIsActive(c.is_active);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const payload = {
        name: name.trim(),
        category: category.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim() || null,
        description: description.trim() || null,
        is_24h: is24h,
        display_order: Number(displayOrder) || 0,
        is_active: isActive,
      };

      if (editingId) {
        const { error: err } = await supabase
          .from("emergency_contacts")
          .update(payload)
          .eq("id", editingId);
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "update",
          entityType: "emergency_contacts",
          entityId: editingId,
          details: { name: payload.name },
        });
      } else {
        const { data, error: err } = await supabase
          .from("emergency_contacts")
          .insert(payload)
          .select("id")
          .single();
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "create",
          entityType: "emergency_contacts",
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

  const handleDelete = async (c: EmergencyContact) => {
    if (!confirm(`Hapus kontak "${c.name}"?`)) return;
    const supabase = createClient();
    await supabase.from("emergency_contacts").delete().eq("id", c.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "delete",
      entityType: "emergency_contacts",
      entityId: c.id,
      details: { name: c.name },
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
          Tambah Kontak Darurat
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {editingId ? "Edit Kontak Darurat" : "Tambah Kontak Darurat"}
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
                Nama Layanan / Posko
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Keamanan RW, Kesehatan, Kebakaran..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Nomor Telepon
              </label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                WhatsApp (Opsional)
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="62812..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Urutan
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Keterangan Singkat
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-700">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={is24h}
                onChange={(e) => setIs24h(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Siaga 24 Jam
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Aktif di Portal
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {editingId ? "Simpan Perubahan" : "Tambah Kontak"}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {contacts.map((c) => (
          <div
            key={c.id}
            className="p-4 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded bg-rose-50 px-2 py-0.5 font-semibold text-rose-700">
                  {c.category}
                </span>
                {c.is_24h && (
                  <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                    24 Jam
                  </span>
                )}
              </div>
              <p className="mt-1 font-bold text-sm text-slate-900">{c.name}</p>
              <p className="text-xs text-slate-500 font-mono">
                {c.phone} {c.whatsapp ? `• WA: ${c.whatsapp}` : ""}
              </p>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(c)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(c)}
                className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
