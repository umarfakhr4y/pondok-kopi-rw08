import { getGalleryPosts } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { AdminGalleryClient } from "@/components/admin/AdminGalleryClient";

export const dynamic = "force-dynamic";

export default async function AdminGaleriPage() {
  const [posts, { profile }] = await Promise.all([
    getGalleryPosts(true),
    getCurrentUserWithProfile(),
  ]);
  if (!profile) return null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          CRUD Galeri Dokumentasi Kegiatan
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Unggah foto kegiatan RW (bisa beberapa gambar per postingan) lengkap
          dengan judul, tanggal, dan deskripsi aktivitas.
        </p>
      </div>
      <AdminGalleryClient posts={posts} adminProfile={profile} />
    </div>
  );
}
