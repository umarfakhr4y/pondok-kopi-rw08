import { getPosts } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { AdminPostsClient } from "@/components/admin/AdminPostsClient";

export const dynamic = "force-dynamic";

export default async function AdminKabarPage() {
  const [posts, { profile }] = await Promise.all([
    getPosts(true),
    getCurrentUserWithProfile(),
  ]);
  if (!profile) return null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          CRUD Berita, Pengumuman &amp; Agenda
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Publikasikan informasi warga, sematkan pengumuman penting ke beranda,
          dan kelola jadwal agenda kegiatan.
        </p>
      </div>
      <AdminPostsClient posts={posts} adminProfile={profile} />
    </div>
  );
}
