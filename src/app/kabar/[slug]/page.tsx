import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { getPostBySlug } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function KabarDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      <Link
        href="/kabar"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Kabar &amp; Agenda
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        {post.cover_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.cover_url}
            alt={post.title}
            className="max-h-80 w-full object-cover"
          />
        )}
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 font-semibold text-emerald-800 capitalize">
              {post.type} • {post.category}
            </span>
            <span className="text-slate-400">
              Dipublikasikan {formatDate(post.created_at)}
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {post.title}
          </h1>

          {(post.event_date || post.event_location) && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-sm text-slate-700">
              {post.event_date && (
                <p className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-emerald-700" />
                  <span>
                    <strong>Waktu:</strong> {formatDate(post.event_date, true)}
                  </span>
                </p>
              )}
              {post.event_location && (
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-700" />
                  <span>
                    <strong>Lokasi:</strong> {post.event_location}
                  </span>
                </p>
              )}
            </div>
          )}

          <div className="prose prose-slate max-w-none text-sm sm:text-base leading-relaxed whitespace-pre-line text-slate-700 pt-2">
            {post.content}
          </div>
        </div>
      </div>
    </article>
  );
}
