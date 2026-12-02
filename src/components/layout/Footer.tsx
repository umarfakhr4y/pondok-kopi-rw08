import Link from "next/link";
import { Building2, MapPin, ShieldCheck } from "lucide-react";
import type { RwSettings } from "@/lib/types";

export function Footer({ settings }: { settings: RwSettings }) {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white pb-20 lg:pb-8">
      <div className="mx-auto max-w-6xl px-4 py-8 grid gap-6 sm:grid-cols-3 text-sm text-slate-600">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <Building2 className="h-4 w-4 text-emerald-700" />
            <span>{settings.rw_name}</span>
          </div>
          <p className="text-xs leading-relaxed">{settings.tagline}</p>
          <div className="flex items-start gap-1.5 text-xs text-slate-500 pt-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-700" />
            <span>{settings.secretariat_address}</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-slate-900">Portal Warga</p>
          <ul className="space-y-1.5 text-xs">
            <li>
              <Link href="/profil" className="hover:text-emerald-700">
                Profil, Visi & Misi
              </Link>
            </li>
            <li>
              <Link href="/pengurus" className="hover:text-emerald-700">
                Struktur Kepengurusan & Lembaga
              </Link>
            </li>
            <li>
              <Link href="/galeri" className="hover:text-emerald-700">
                Galeri Kegiatan Warga
              </Link>
            </li>
            <li>
              <Link href="/darurat" className="hover:text-emerald-700">
                Kontak Darurat 24 Jam
              </Link>
            </li>
            <li>
              <Link href="/layanan/pengaduan" className="hover:text-emerald-700">
                Aspirasi & Keluhan Warga
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-slate-900">Akses Pengurus</p>
          <p className="text-xs text-slate-500">
            Pengurus RW terverifikasi dapat masuk untuk mengelola data portal,
            surat warga, pengaduan, dan laporan kas.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
            Login Panel Admin
          </Link>
        </div>
      </div>
      <div className="border-t border-slate-100 px-4 py-3 text-center text-[11px] text-slate-400">
        © {new Date().getFullYear()} {settings.rw_name} • Portal Warga Berbasis PWA
      </div>
    </footer>
  );
}
