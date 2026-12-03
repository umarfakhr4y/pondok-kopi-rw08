import Link from "next/link";
import {
  FileText,
  Images,
  Megaphone,
  Newspaper,
  PhoneCall,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { FEATURES } from "@/lib/features";
import { createClient } from "@/lib/supabase/server";
import { cn, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard Admin RW",
};

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const [
    pendingLettersRes,
    openComplaintsRes,
    pendingUmkmRes,
    orgRes,
    postsRes,
    galleryRes,
    emergencyRes,
    financeRes,
  ] = await Promise.all([
    supabase
      .from("letter_requests")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "processing"]),
    supabase
      .from("complaints")
      .select("id", { count: "exact", head: true })
      .in("status", ["open", "in_progress"]),
    supabase
      .from("umkm_listings")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("organization_members")
      .select("id", { count: "exact", head: true }),
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase.from("gallery_posts").select("id", { count: "exact", head: true }),
    supabase
      .from("emergency_contacts")
      .select("id", { count: "exact", head: true }),
    FEATURES.finance
      ? supabase.from("finance_transactions").select("type, amount")
      : Promise.resolve({ data: [] as Array<{ type: string; amount: number }> }),
  ]);

  const txs = financeRes.data ?? [];
  const balance = txs.reduce(
    (sum, t) =>
      sum + (t.type === "income" ? Number(t.amount) : -Number(t.amount)),
    0
  );

  const stats = [
    {
      label: "Surat Perlu Diproses",
      value: pendingLettersRes.count ?? 0,
      href: "/admin/surat",
      icon: FileText,
      tone: "text-amber-700 bg-amber-50 border-amber-200",
    },
    {
      label: "Pengaduan Aktif",
      value: openComplaintsRes.count ?? 0,
      href: "/admin/pengaduan",
      icon: Megaphone,
      tone: "text-rose-700 bg-rose-50 border-rose-200",
    },
    {
      label: "UMKM Menunggu Moderasi",
      value: pendingUmkmRes.count ?? 0,
      href: "/admin/umkm",
      icon: Store,
      tone: "text-sky-700 bg-sky-50 border-sky-200",
    },
    ...(FEATURES.finance
      ? [
          {
            label: "Saldo Kas RW",
            value: formatRupiah(balance),
            href: "/admin/keuangan",
            icon: Wallet,
            tone: "text-sky-600 bg-sky-50 border-sky-200",
          },
        ]
      : []),
  ];

  const shortcuts = [
    {
      label: "Kelola Pengurus & Lembaga",
      count: `${orgRes.count ?? 0} anggota`,
      href: "/admin/pengurus",
      icon: Users,
    },
    {
      label: "Kelola Kabar & Agenda",
      count: `${postsRes.count ?? 0} publikasi`,
      href: "/admin/kabar",
      icon: Newspaper,
    },
    {
      label: "Kelola Galeri Kegiatan",
      count: `${galleryRes.count ?? 0} album`,
      href: "/admin/galeri",
      icon: Images,
    },
    {
      label: "Kelola Kontak Darurat",
      count: `${emergencyRes.count ?? 0} nomor`,
      href: "/admin/darurat",
      icon: PhoneCall,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Dashboard Admin RW 08
        </h1>
        <p className="text-sm text-slate-600">
          Kelola seluruh konten portal publik, layanan surat, pengaduan,
          keuangan, dan UMKM warga.
        </p>
      </div>

      <div
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          FEATURES.finance ? "lg:grid-cols-4" : "lg:grid-cols-3"
        )}
      >
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.href}
              href={s.href}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-sky-300 transition-colors space-y-3"
            >
              <div
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${s.tone}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">{s.label}</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {s.value}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-3 hover:border-sky-300 transition-colors"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{item.label}</p>
                <p className="text-xs text-slate-500">{item.count}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
