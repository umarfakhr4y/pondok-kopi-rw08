"use client";

import { useMemo, useState } from "react";
import { MessageCircle, Phone, Search, Shield, Users } from "lucide-react";
import { ORG_CATEGORY_LABELS, formatWhatsAppUrl, cn } from "@/lib/utils";
import type { OrgCategory, OrganizationMember } from "@/lib/types";

const CATEGORIES: Array<{ key: "all" | OrgCategory; label: string }> = [
  { key: "all", label: "Semua" },
  { key: "rw", label: ORG_CATEGORY_LABELS.rw },
  { key: "rt", label: ORG_CATEGORY_LABELS.rt },
  { key: "karang_taruna", label: ORG_CATEGORY_LABELS.karang_taruna },
  { key: "pkk", label: ORG_CATEGORY_LABELS.pkk },
  { key: "posyandu", label: ORG_CATEGORY_LABELS.posyandu },
  { key: "dkm", label: ORG_CATEGORY_LABELS.dkm },
  { key: "security", label: ORG_CATEGORY_LABELS.security },
];

export function OrgDirectoryClient({
  members,
  isAuthenticated = false,
}: {
  members: OrganizationMember[];
  isAuthenticated?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"all" | OrgCategory>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (activeTab !== "all" && m.category !== activeTab) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.position.toLowerCase().includes(q) ||
        (m.rt_scope?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [members, activeTab, search]);

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama pengurus, jabatan, atau RT..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-sky-500 focus:outline-none"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setActiveTab(cat.key)}
            className={cn(
              "shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors border",
              activeTab === cat.key
                ? "bg-sky-600 text-white border-sky-700"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Tidak ada data pengurus yang sesuai filter.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m) => {
            const initials = m.name
              .split(" ")
              .slice(0, 2)
              .map((s) => s[0])
              .join("")
              .toUpperCase();

            return (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  {m.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.photo_url}
                      alt={m.name}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-100 font-bold text-sky-800 text-sm">
                      {m.category === "security" ? (
                        <Shield className="h-5 w-5" />
                      ) : (
                        initials || <Users className="h-5 w-5" />
                      )}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {ORG_CATEGORY_LABELS[m.category]}
                      {m.rt_scope ? ` • ${m.rt_scope}` : ""}
                    </span>
                    <h3 className="mt-1 font-bold text-slate-900 text-sm truncate">
                      {m.name}
                    </h3>
                    <p className="text-xs text-sky-600 font-medium">
                      {m.position}
                    </p>
                    {m.period && (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Masa bakti: {m.period}
                      </p>
                    )}
                  </div>
                </div>

                {isAuthenticated && m.phone && (
                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    <a
                      href={`tel:${m.phone}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Telepon
                    </a>
                    <a
                      href={formatWhatsAppUrl(
                        m.phone,
                        `Halo ${m.name} (${m.position}), saya warga RW 08 Pondok Kopi.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-600 py-2 text-xs font-semibold text-white hover:bg-sky-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
