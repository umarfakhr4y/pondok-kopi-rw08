"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, Images, Search } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import type { GalleryPost } from "@/lib/types";

export function GalleryDirectoryClient({ posts }: { posts: GalleryPost[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const categories = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    posts.forEach((p) => {
      const label = p.category.trim();
      const key = label.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { label, count: 1 });
      }
    });
    return Array.from(counts.values());
  }, [posts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const catLower = category.trim().toLowerCase();
    return posts.filter((p) => {
      if (catLower !== "all" && p.category.trim().toLowerCase() !== catLower) {
        return false;
      }
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [posts, search, category]);

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari dokumentasi kegiatan RW..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors",
            category === "all"
              ? "bg-emerald-700 text-white border-emerald-700"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          )}
        >
          Semua ({posts.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.label}
            type="button"
            onClick={() => setCategory(cat.label)}
            className={cn(
              "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors",
              category.toLowerCase() === cat.label.toLowerCase()
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            {cat.label} ({cat.count})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada dokumentasi galeri kegiatan untuk kategori ini.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => {
            const cover = post.image_urls?.[0];
            const totalPhotos = post.image_urls?.length ?? 0;

            return (
              <Link
                key={post.id}
                href={`/galeri/${post.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:border-emerald-300 hover:shadow-sm transition-all flex flex-col"
              >
                <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover}
                      alt={post.title}
                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Images className="h-10 w-10" />
                    </div>
                  )}
                  {totalPhotos > 1 && (
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                      <Images className="h-3.5 w-3.5" />
                      {totalPhotos} Foto
                    </span>
                  )}
                </div>

                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-semibold text-emerald-800">
                        {post.category}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDate(post.created_at)}
                      </span>
                    </div>
                    <h2 className="font-bold text-slate-900 line-clamp-2 group-hover:text-emerald-700">
                      {post.title}
                    </h2>
                    <p className="text-xs text-slate-600 line-clamp-3">
                      {post.description}
                    </p>
                  </div>

                  {post.activity_date && (
                    <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <CalendarDays className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Kegiatan: {formatDate(post.activity_date)}</span>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
