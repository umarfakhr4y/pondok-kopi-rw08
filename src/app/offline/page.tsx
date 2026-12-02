"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PhoneCall, RefreshCw, ShieldAlert, WifiOff } from "lucide-react";
import { DEMO_EMERGENCY_CONTACTS } from "@/lib/demo-data";
import { loadEmergencyContactsCache } from "@/lib/offline-cache";
import type { EmergencyContact } from "@/lib/types";

export default function OfflinePage() {
  const [contacts, setContacts] = useState<EmergencyContact[]>(
    DEMO_EMERGENCY_CONTACTS
  );

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const cached = loadEmergencyContactsCache();
      if (cached.length > 0) {
        setContacts(cached);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center space-y-3">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <WifiOff className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          Anda Sedang Offline
        </h1>
        <p className="text-sm text-slate-600">
          Koneksi internet sedang tidak tersedia. Halaman dinamis seperti
          keuangan terbaru dan pengajuan surat memerlukan internet, namun{" "}
          <strong>Kontak Darurat RW 08</strong> tetap dapat Anda hubungi di
          bawah ini.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <RefreshCw className="h-4 w-4" />
            Coba Muat Ulang
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Ke Beranda
          </Link>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-rose-700">
          <ShieldAlert className="h-5 w-5" />
          <h2 className="font-bold text-slate-900">
            Kontak Darurat (Tersedia Offline)
          </h2>
        </div>
        <div className="space-y-3">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5"
            >
              <div>
                <p className="font-semibold text-slate-900 text-sm">
                  {contact.name}
                </p>
                <p className="text-xs text-slate-500">
                  {contact.category} • {contact.phone}
                </p>
              </div>
              <a
                href={`tel:${contact.phone.replace(/\D/g, "") || contact.phone}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Telepon
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
