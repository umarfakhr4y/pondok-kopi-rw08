"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Loader2, Pin, Plus, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction, uploadPublicAsset } from "@/lib/admin-client";
import { formatDate, slugify } from "@/lib/utils";
import type { Post, PostType, Profile } from "@/lib/types";

export function AdminPostsClient({
  posts,
  adminProfile,
}: {
  posts: Post[];
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [type, setType] = useState<PostType>("berita");
  const [category, setCategory] = useState("Umum");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setType("berita");
    setCategory("Umum");
    setTitle("");
    setContent("");
    setCoverUrl("");
    setEventDate("");
    setEventLocation("");
    setIsPinned(false);
    setIsPublished(true);
    setError(null);
  };

  const openEdit = (p: Post) => {
    setEditingId(p.id);
    setType(p.type);
    setCategory(p.category);
    setTitle(p.title);
    setContent(p.content);
    setCoverUrl(p.cover_url ?? "");
    setEventDate(p.event_date ? p.event_date.slice(0, 16) : "");
    setEventLocation(p.event_location ?? "");
    setIsPinned(p.is_pinned);
    setIsPublished(p.is_published);
    setShowForm(true);
  };

  const handleUploadCover = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadPublicAsset("posts", file);
      setCoverUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal unggah gambar.");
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
      const baseSlug = slugify(title) || "kabar-rw";
      const payload = {
        type,
        category: category.trim() || "Umum",
        title: title.trim(),
        content: content.trim(),
        cover_url: coverUrl.trim() || null,
        event_date: eventDate ? new Date(eventDate).toISOString() : null,
        event_location: eventLocation.trim() || null,
        is_pinned: isPinned,
        is_published: isPublished,
        author_id: adminProfile.id,
      };

      if (editingId) {
        const { error: err } = await supabase
          .from("posts")
          .update(payload)
          .eq("id", editingId);
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "update",
          entityType: "posts",
          entityId: editingId,
          details: { title: payload.title },
        });
      } else {
        const slug = `${baseSlug}-${Date.now().toString(36)}`;
        const { data, error: err } = await supabase
          .from("posts")
          .insert({ ...payload, slug })
          .select("id")
          .single();
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "create",
          entityType: "posts",
          entityId: data?.id,
          details: { title: payload.title },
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

  const handleDelete = async (p: Post) => {
    if (!confirm(`Hapus publikasi "${p.title}"?`)) return;
    const supabase = createClient();
    await supabase.from("posts").delete().eq("id", p.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "delete",
      entityType: "posts",
      entityId: p.id,
      details: { title: p.title },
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
          Buat Berita / Pengumuman / Agenda
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {editingId ? "Edit Publikasi" : "Buat Publikasi Baru"}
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

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Jenis
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as PostType)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="berita">Berita</option>
                <option value="pengumuman">Pengumuman</option>
                <option value="agenda">Agenda Kegiatan</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Kategori / Lembaga
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Umum, Keamanan, Posyandu, PKK, DKM..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Gambar Sampul
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Mengunggah..." : coverUrl ? "Ganti Cover" : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadCover(f);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Judul
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Isi Konten
            </label>
            <textarea
              required
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          {type === "agenda" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Waktu Kegiatan
                </label>
                <input
                  type="datetime-local"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Lokasi Kegiatan
                </label>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-4 text-xs text-slate-700">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Sematkan (Pin) di Beranda
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded"
              />
              Terbitkan Sekarang (Published)
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {editingId ? "Simpan Perubahan" : "Terbitkan"}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {posts.map((p) => (
          <div
            key={p.id}
            className="p-4 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800 capitalize">
                  {p.type} • {p.category}
                </span>
                {p.is_pinned && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                    <Pin className="h-3 w-3" /> Pinned
                  </span>
                )}
                {!p.is_published && (
                  <span className="rounded bg-slate-200 px-2 py-0.5 font-semibold text-slate-700">
                    Draft
                  </span>
                )}
              </div>
              <p className="mt-1 font-bold text-sm text-slate-900 truncate">
                {p.title}
              </p>
              <p className="text-xs text-slate-400">
                {formatDate(p.created_at, true)}
              </p>
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p)}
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
