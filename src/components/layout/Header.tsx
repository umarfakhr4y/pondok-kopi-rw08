import Link from "next/link";
import {
  Building2,
  PhoneCall,
  ShieldCheck,
  UserCircle2,
  LogIn,
} from "lucide-react";
import type { Profile, RwSettings } from "@/lib/types";

interface HeaderProps {
  settings: RwSettings;
  profile: Profile | null;
}

const DESKTOP_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil", label: "Profil & Visi Misi" },
  { href: "/pengurus", label: "Kepengurusan" },
  { href: "/kabar", label: "Kabar & Agenda" },
  { href: "/galeri", label: "Galeri" },
  { href: "/layanan/surat", label: "Layanan Mandiri" },
  { href: "/keuangan", label: "Keuangan" },
  { href: "/umkm", label: "UMKM" },
];

export function Header({ settings, profile }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">
              {settings.rw_name}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              Kel. {settings.kelurahan}, {settings.kecamatan}
            </p>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {DESKTOP_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/darurat"
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Darurat</span>
          </Link>

          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          )}

          {profile ? (
            <Link
              href="/akun"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
            >
              <UserCircle2 className="h-4 w-4" />
              <span className="max-w-[90px] truncate hidden sm:inline">
                {profile.full_name}
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
