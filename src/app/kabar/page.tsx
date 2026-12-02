import Link from "next/link";
import { CalendarDays, MapPin, Newspaper } from "lucide-react";
import { getPosts } from "@/lib/data";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kabar, Pengumuman & Agenda",
};

export default async function KabarPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const activeType =
    type === "berita" || type === "pengumuman" || type === "agenda"
      ? type
      : "all";

  const posts = await getPosts();
  const filtered =
    activeType === "all" ? posts : posts.filter((p) => p.type === activeType);

  const tabs = [
    { key: "all", label: "Semua", href: "/kabar" },
    { key: "pengumuman", label: "Pengumuman", href: "/kabar?type=pengumuman" },
    { key: "agenda", label: "Agenda", href: "/kabar?type=agenda" },
    { key: "berita", label: "Berita", href: "/kabar?type=berita" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Newspaper className="h-6 w-6 text-emerald-700" />
          Kabar, Pengumuman &amp; Agenda
        </h1>
        <p className="text-sm text-slate-600">
          Informasi resmi kegiatan RW, Posyandu, PKK, Karang Taruna, dan DKM.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            className={cn(
              "shrink-0 rounded-xl px-4 py-2 text-xs font-semibold border transition-colors",
              activeType === tab.key
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada kabar atau agenda untuk kategori ini.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((post) => (
            <Link
              key={post.id}
              href={`/kabar/${post.slug}`}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:border-emerald-300 transition-colors flex flex-col"
            >
              {post.cover_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.cover_url}
                  alt={post.title}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-5 space-y-2.5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-semibold text-emerald-800 capitalize">
                      {post.type} • {post.category}
                    </span>
                    <span className="text-slate-400">
                      {formatDate(post.created_at)}
                    </span>
                  </div>
                  <h2 className="font-bold text-slate-900 line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3">
                    {post.content}
                  </p>
                </div>

                {(post.event_date || post.event_location) && (
                  <div className="pt-3 border-t border-slate-100 space-y-1 text-xs text-slate-500">
                    {post.event_date && (
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 text-emerald-700" />
                        <span>{formatDate(post.event_date, true)}</span>
                      </p>
                    )}
                    {post.event_location && (
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                        <span>{post.event_location}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
