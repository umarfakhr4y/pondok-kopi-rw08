import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, Images } from "lucide-react";
import { getGalleryPostBySlug } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { GalleryDetailClient } from "@/components/modules/GalleryDetailClient";

export const dynamic = "force-dynamic";

export default async function GaleriDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getGalleryPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <Link
        href="/galeri"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Galeri Kegiatan
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 font-semibold text-emerald-800">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            Diupload: {formatDate(post.created_at, true)}
          </span>
          {post.activity_date && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <CalendarDays className="h-3.5 w-3.5 text-emerald-700" />
              Tanggal Kegiatan: {formatDate(post.activity_date)}
            </span>
          )}
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          {post.title}
        </h1>

        <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line text-slate-700">
          {post.description}
        </p>

        <div className="pt-2 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
            <Images className="h-4 w-4 text-emerald-700" />
            Dokumentasi Foto ({post.image_urls?.length ?? 0})
          </p>
          <GalleryDetailClient
            images={post.image_urls ?? []}
            title={post.title}
          />
        </div>
      </div>
    </article>
  );
}
