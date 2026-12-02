"use client";

import { useMemo, useState } from "react";
import { MapPin, MessageCircle, Search, Store } from "lucide-react";
import { cn, formatWhatsAppUrl } from "@/lib/utils";
import type { UmkmListing } from "@/lib/types";

export function UmkmDirectoryClient({ items }: { items: UmkmListing[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const categories = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => set.add(i.category));
    return ["all", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.business_name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.owner_name.toLowerCase().includes(q)
      );
    });
  }, [items, search, category]);

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari produk, jasa, atau nama usaha warga..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={cn(
              "shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors",
              category === cat
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            {cat === "all" ? "Semua Kategori" : cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada UMKM warga yang sesuai pencarian.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs flex flex-col justify-between"
            >
              <div>
                {item.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.photo_url}
                    alt={item.business_name}
                    className="h-40 w-full object-cover"
                  />
                ) : (
                  <div className="h-32 w-full bg-emerald-50 flex items-center justify-center text-emerald-700">
                    <Store className="h-10 w-10 opacity-40" />
                  </div>
                )}

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 font-semibold text-emerald-800">
                      {item.category}
                    </span>
                    <span className="text-slate-500 font-medium">
                      RT {item.rt_number}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">
                    {item.business_name}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-3">
                    {item.description}
                  </p>
                  {item.price_range && (
                    <p className="text-xs font-semibold text-emerald-700">
                      Kisaran harga: {item.price_range}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 flex items-center gap-1 pt-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {item.owner_name}
                      {item.address ? ` • ${item.address}` : ""}
                    </span>
                  </p>
                </div>
              </div>

              <div className="p-4 pt-0">
                <a
                  href={formatWhatsAppUrl(
                    item.whatsapp,
                    `Halo ${item.business_name}, saya warga RW 08 tertarik dengan produk/jasa Anda.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hubungi via WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
