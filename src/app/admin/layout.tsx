import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Building2,
  ClipboardList,
  FileText,
  History,
  Images,
  LayoutDashboard,
  Megaphone,
  Newspaper,
  PhoneCall,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { FEATURES } from "@/lib/features";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/profil", label: "Profil RW", icon: Building2 },
  { href: "/admin/pengurus", label: "Kepengurusan", icon: Users },
  { href: "/admin/darurat", label: "Kontak Darurat", icon: PhoneCall },
  { href: "/admin/kabar", label: "Kabar & Agenda", icon: Newspaper },
  { href: "/admin/galeri", label: "Galeri Kegiatan", icon: Images },
  { href: "/admin/surat", label: "Layanan Surat", icon: FileText },
  { href: "/admin/pengaduan", label: "Pengaduan", icon: Megaphone },
  ...(FEATURES.finance
    ? [{ href: "/admin/keuangan", label: "Keuangan Kas", icon: Wallet }]
    : []),
  { href: "/admin/umkm", label: "UMKM Warga", icon: Store },
  { href: "/admin/audit", label: "Audit Log", icon: History },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 space-y-3">
          <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-amber-700" />
            Panel Admin Membutuhkan Konfigurasi Supabase
          </h1>
          <p className="text-sm text-slate-700">
            Untuk menggunakan login Admin dan fitur CRUD penuh, buat project di
            Supabase, jalankan <code>supabase/schema.sql</code> dan{" "}
            <code>supabase/seed.sql</code>, lalu isi file{" "}
            <code>.env.local</code>.
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Kembali ke Portal Publik
          </Link>
        </div>
      </div>
    );
  }

  const { user, profile } = await getCurrentUserWithProfile();
  if (!user || !profile) {
    redirect("/login?next=/admin");
  }
  if (profile.role !== "admin") {
    redirect("/akun?error=forbidden");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-64 shrink-0 space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-600">
              Panel Pengurus RW
            </p>
            <p className="mt-1 font-bold text-slate-900 truncate">
              {profile.full_name}
            </p>
            <p className="text-xs text-slate-500 truncate">{profile.email}</p>
          </div>

          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex shrink-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800 transition-colors"
                >
                  <Icon className="h-4 w-4 shrink-0 text-sky-600" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
