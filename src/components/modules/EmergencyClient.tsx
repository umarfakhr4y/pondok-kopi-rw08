"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clock, MessageCircle, PhoneCall, RotateCcw } from "lucide-react";
import { saveEmergencyContactsCache } from "@/lib/offline-cache";
import { cn, formatWhatsAppUrl } from "@/lib/utils";
import type { EmergencyContact } from "@/lib/types";

export function EmergencyClient({
  contacts,
  initialCategory = "all",
}: {
  contacts: EmergencyContact[];
  initialCategory?: string;
}) {
  const [selectedCategory, setSelectedCategory] =
    useState<string>(initialCategory);

  useEffect(() => {
    if (contacts.length > 0) {
      saveEmergencyContactsCache(contacts);
    }
  }, [contacts]);

  const categoryGroups = useMemo(() => {
    const counts = new Map<string, { label: string; count: number }>();
    contacts.forEach((c) => {
      const label = c.category.trim();
      const key = label.toLowerCase();
      const existing = counts.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(key, { label, count: 1 });
      }
    });
    return Array.from(counts.values());
  }, [contacts]);

  const normalizedSelected = selectedCategory.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!normalizedSelected || normalizedSelected === "all") return contacts;
    return contacts.filter(
      (c) => c.category.trim().toLowerCase() === normalizedSelected
    );
  }, [contacts, normalizedSelected]);

  const activeLabel =
    normalizedSelected === "all"
      ? null
      : categoryGroups.find(
          (g) => g.label.toLowerCase() === normalizedSelected
        )?.label ?? selectedCategory;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Link
          href="/darurat"
          scroll={false}
          onClick={() => setSelectedCategory("all")}
          className={cn(
            "inline-flex items-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors",
            normalizedSelected === "all"
              ? "bg-rose-600 text-white border-rose-600"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          )}
        >
          Semua ({contacts.length})
        </Link>

        {categoryGroups.map((group) => {
          const isActive =
            normalizedSelected === group.label.toLowerCase();
          return (
            <Link
              key={group.label}
              href={`/darurat?kategori=${encodeURIComponent(group.label)}`}
              scroll={false}
              onClick={() => setSelectedCategory(group.label)}
              className={cn(
                "inline-flex items-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors",
                isActive
                  ? "bg-rose-600 text-white border-rose-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              )}
            >
              {group.label} ({group.count})
            </Link>
          );
        })}
      </div>

      {activeLabel && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
          <span className="text-slate-600">
            Menampilkan kategori:{" "}
            <strong className="text-slate-900">{activeLabel}</strong> (
            {filtered.length} kontak)
          </span>
          <Link
            href="/darurat"
            scroll={false}
            onClick={() => setSelectedCategory("all")}
            className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            Tampilkan Semua
          </Link>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Tidak ada kontak darurat pada kategori ini.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((contact) => {
            const telDigits = contact.phone.replace(/\D/g, "");
            return (
              <div
                key={contact.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/darurat?kategori=${encodeURIComponent(contact.category.trim())}`}
                      scroll={false}
                      onClick={() => setSelectedCategory(contact.category.trim())}
                      className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      {contact.category}
                    </Link>
                    {contact.is_24h && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <Clock className="h-3 w-3" />
                        Siaga 24 Jam
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-900 pt-1">
                    {contact.name}
                  </h3>
                  {contact.description && (
                    <p className="text-xs text-slate-600">
                      {contact.description}
                    </p>
                  )}
                  <p className="text-sm font-mono font-semibold text-slate-800 pt-1">
                    {contact.phone}
                  </p>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <a
                    href={`tel:${telDigits || contact.phone}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    <PhoneCall className="h-4 w-4" />
                    Telepon Sekarang
                  </a>
                  {contact.whatsapp && (
                    <a
                      href={formatWhatsAppUrl(
                        contact.whatsapp,
                        `DARURAT/BANTUAN: Saya warga RW 08 Pondok Kopi membutuhkan bantuan dari ${contact.name}.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
