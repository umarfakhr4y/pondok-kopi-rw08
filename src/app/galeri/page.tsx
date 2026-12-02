import { Images } from "lucide-react";
import { getGalleryPosts } from "@/lib/data";
import { GalleryDirectoryClient } from "@/components/modules/GalleryDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Galeri Kegiatan RW",
};

export default async function GaleriPage() {
  const posts = await getGalleryPosts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Images className="h-6 w-6 text-emerald-700" />
          Galeri Kegiatan RW 08 Pondok Kopi
        </h1>
        <p className="text-sm text-slate-600">
          Dokumentasi foto aktivitas warga, kerja bakti, Posyandu, PKK, Karang
          Taruna, dan kegiatan DKM.
        </p>
      </div>

      <GalleryDirectoryClient posts={posts} />
    </div>
  );
}
