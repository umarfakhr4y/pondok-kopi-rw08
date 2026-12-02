"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit2, Images, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction, uploadPublicAsset } from "@/lib/admin-client";
import { formatDate, slugify } from "@/lib/utils";
import type { GalleryPost, Profile } from "@/lib/types";

const GALLERY_CATEGORY_SUGGESTIONS = [
  "Kerja Bakti",
  "Posyandu",
  "PKK",
  "Karang Taruna",
  "DKM / Keagamaan",
  "Keamanan",
  "Kegiatan RW",
];

export function AdminGalleryClient({
  posts,
  adminProfile,
}: {
  posts: GalleryPost[];
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Kegiatan RW");
  const [description, setDescription] = useState("");
  const [activityDate, setActivityDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Kegiatan RW");
    setDescription("");
    setActivityDate(new Date().toISOString().slice(0, 10));
    setImageUrls([]);
    setIsPublished(true);
    setError(null);
  };

  const openEdit = (post: GalleryPost) => {
    setEditingId(post.id);
    setTitle(post.title);
    setCategory(post.category);
    setDescription(post.description);
    setActivityDate(post.activity_date ?? "");
    setImageUrls(post.image_urls ?? []);
    setIsPublished(post.is_published);
    setError(null);
    setShowForm(true);
  };

  const handleUploadImages = async (files: FileList) => {
    if (files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const uploaded: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await uploadPublicAsset("gallery", files[i]);
        uploaded.push(url);
      }
      setImageUrls((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengunggah gambar kegiatan."
      );
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (imageUrls.length === 0) {
      setError("Unggah minimal 1 gambar kegiatan terlebih dahulu.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      const baseSlug = slugify(title) || "galeri-rw";
      const payload = {
        title: title.trim(),
        category: category.trim() || "Kegiatan RW",
        description: description.trim(),
        image_urls: imageUrls,
        activity_date: activityDate || null,
        is_published: isPublished,
        author_id: adminProfile.id,
      };

      if (editingId) {
        const { error: err } = await supabase
          .from("gallery_posts")
          .update(payload)
          .eq("id", editingId);
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "update",
          entityType: "gallery_posts",
          entityId: editingId,
          details: { title: payload.title, photo_count: imageUrls.length },
        });
      } else {
        const slug = `${baseSlug}-${Date.now().toString(36)}`;
        const { data, error: err } = await supabase
          .from("gallery_posts")
          .insert({ ...payload, slug })
          .select("id")
          .single();
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "create",
          entityType: "gallery_posts",
          entityId: data?.id,
          details: { title: payload.title, photo_count: imageUrls.length },
        });
      }

      setShowForm(false);
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan galeri.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: GalleryPost) => {
    if (!confirm(`Hapus dokumentasi galeri "${post.title}"?`)) return;
    const supabase = createClient();
    await supabase.from("gallery_posts").delete().eq("id", post.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "delete",
      entityType: "gallery_posts",
      entityId: post.id,
      details: { title: post.title },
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
          Tambah Postingan Galeri
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {editingId ? "Edit Postingan Galeri" : "Tambah Dokumentasi Baru"}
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
            <div className="sm:col-span-2 space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Judul Kegiatan
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Kerja Bakti Minggu Pagi RT 01 - RT 12"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Tanggal Kegiatan (Opsional)
              </label>
              <input
                type="date"
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Kategori Kegiatan
            </label>
            <input
              type="text"
              required
              list="gallery-categories"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Kerja Bakti, Posyandu, PKK, Karang Taruna..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <datalist id="gallery-categories">
              {GALLERY_CATEGORY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Deskripsi / Cerita Kegiatan
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Tuliskan keterangan lengkap kegiatan yang berlangsung..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              Foto-foto Kegiatan (Bisa pilih banyak sekaligus)
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center hover:bg-slate-100">
              <Upload className="h-5 w-5 text-slate-500" />
              <span className="mt-1 text-xs font-semibold text-slate-700">
                {uploading
                  ? "Sedang mengunggah foto..."
                  : "Klik untuk pilih & tambah gambar kegiatan"}
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                disabled={uploading}
                onChange={(e) => {
                  if (e.target.files) {
                    handleUploadImages(e.target.files);
                  }
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>

            {imageUrls.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {imageUrls.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Hapus foto"
                      className="absolute right-1.5 top-1.5 rounded-full bg-rose-600 p-1 text-white shadow hover:bg-rose-700"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            Terbitkan di Halaman Galeri Publik
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {editingId ? "Simpan Perubahan" : "Terbitkan ke Galeri"}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {posts.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500">
            Belum ada postingan galeri kegiatan.
          </p>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                {post.image_urls?.[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.image_urls[0]}
                    alt={post.title}
                    className="h-14 w-20 shrink-0 rounded-xl object-cover border border-slate-200"
                  />
                ) : (
                  <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <Images className="h-5 w-5" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-800">
                      {post.category}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                      {post.image_urls?.length ?? 0} foto
                    </span>
                    {!post.is_published && (
                      <span className="rounded bg-slate-200 px-2 py-0.5 font-semibold text-slate-700">
                        Draft
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-bold text-sm text-slate-900 truncate">
                    {post.title}
                  </p>
                  <p className="text-xs text-slate-400">
                    Diupload: {formatDate(post.created_at, true)}
                  </p>
                </div>
              </div>

              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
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
