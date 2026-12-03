import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  FileText,
  Images,
  Megaphone,
  PhoneCall,
  ShieldAlert,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { FEATURES } from "@/lib/features";
import {
  getEmergencyContacts,
  getFinanceTransactions,
  getGalleryPosts,
  getPosts,
  getRwSettings,
  getPublicUmkmListings,
} from "@/lib/data";
import { formatDate, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, posts, transactions, emergency, umkm, gallery] =
    await Promise.all([
      getRwSettings(),
      getPosts(),
      FEATURES.finance ? getFinanceTransactions() : Promise.resolve([]),
      getEmergencyContacts(),
      getPublicUmkmListings(),
      getGalleryPosts(),
    ]);

  const pinnedPost = posts.find((p) => p.is_pinned);
  const upcomingAgendas = posts
    .filter((p) => p.type === "agenda")
    .slice(0, 3);
  const latestPosts = posts.slice(0, 4);

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + Number(t.amount), 0);
  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + Number(t.amount), 0);
  const currentBalance = totalIncome - totalExpense;

  const quickMenus = [
    {
      href: "/layanan/surat",
      title: "Surat Pengantar",
      desc: "Ajukan surat online",
      icon: FileText,
      color: "bg-sky-50 text-sky-600 border-sky-200",
    },
    {
      href: "/layanan/pengaduan",
      title: "Lapor Warga",
      desc: "Aspirasi & keluhan",
      icon: Megaphone,
      color: "bg-amber-50 text-amber-700 border-amber-200",
    },
    {
      href: "/darurat",
      title: "Kontak Darurat",
      desc: `${emergency.length} nomor siaga`,
      icon: ShieldAlert,
      color: "bg-rose-50 text-rose-700 border-rose-200",
    },
    FEATURES.finance
      ? {
          href: "/keuangan",
          title: "Kas RW",
          desc: "Transparansi dana",
          icon: Wallet,
          color: "bg-sky-50 text-sky-700 border-sky-200",
        }
      : {
          href: "/galeri",
          title: "Galeri RW",
          desc: `${gallery.length} dokumentasi`,
          icon: Images,
          color: "bg-sky-50 text-sky-700 border-sky-200",
        },
    {
      href: "/pengurus",
      title: "Kepengurusan",
      desc: "RW, RT, PKK, DKM",
      icon: Users,
      color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
    {
      href: "/umkm",
      title: "UMKM Warga",
      desc: `${umkm.length} usaha lokal`,
      icon: Store,
      color: "bg-blue-50 text-blue-700 border-blue-200",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      {/* Himbauan Status Development / Pinned Announcement */}
      {FEATURES.devNotice ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <Bell className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
              Pemberitahuan • Tahap Pengembangan
            </span>
            <p className="mt-1 font-semibold text-sm sm:text-base">
              Website Portal RW 08 Pondok Kopi Masih Dalam Proses Pengembangan
            </p>
            <p className="mt-0.5 text-xs sm:text-sm text-amber-900/90 leading-relaxed">
              Mohon maaf apabila masih terdapat fitur, informasi, atau data yang
              belum lengkap maupun sedang diuji coba.</p>
          </div>
          
        </div>
      ) : (
        pinnedPost && (
          <Link
            href={`/kabar/${pinnedPost.slug}`}
            className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 hover:bg-amber-100/70 transition-colors"
          >
            <Bell className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                Pengumuman Penting
              </span>
              <p className="mt-1 font-semibold text-sm sm:text-base">
                {pinnedPost.title}
              </p>
              <p className="mt-0.5 text-xs text-amber-800 line-clamp-2">
                {pinnedPost.content}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-amber-700 mt-1" />
          </Link>
        )
      )}

      {/* Hero Section */}
      <section className="rounded-3xl bg-gradient-to-br from-[#082058] via-[#0860D0] to-sky-500 p-6 sm:p-8 text-white shadow-sm">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-sky-50 backdrop-blur">
            Portal Digital Warga • Kel. {settings.kelurahan}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Selamat Datang di {settings.rw_name}
          </h1>
          <p className="text-sm sm:text-base text-sky-50/90 leading-relaxed">
            {settings.tagline}. Akses informasi kepengurusan, layanan surat
            mandiri, pengaduan lingkungan,{" "}
            {FEATURES.finance ? "transparansi keuangan, " : ""}galeri kegiatan,
            dan UMKM warga dalam satu genggaman.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href="/layanan/surat"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-50 transition-colors"
            >
              <FileText className="h-4 w-4" />
              Ajukan Surat
            </Link>
            <Link
              href="/darurat"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition-colors"
            >
              <PhoneCall className="h-4 w-4" />
              Kontak Darurat
            </Link>
            <Link
              href="/profil"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Profil &amp; Visi Misi
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          Layanan &amp; Menu Utama
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickMenus.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-sky-300 hover:shadow-sm transition-all flex flex-col gap-2.5"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-slate-900 group-hover:text-sky-600">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Ringkasan Kas & Agenda */}
      <div className={FEATURES.finance ? "grid gap-6 lg:grid-cols-5" : ""}>
        {FEATURES.finance && (
          <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Wallet className="h-5 w-5 text-sky-600" />
                Ringkasan Kas RW
              </h2>
              <Link
                href="/keuangan"
                className="text-xs font-semibold text-sky-600 hover:underline"
              >
                Detail →
              </Link>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-100 p-4">
              <p className="text-xs font-medium text-sky-800">
                Saldo Kas Tersedia
              </p>
              <p className="mt-1 text-2xl font-bold text-sky-900">
                {formatRupiah(currentBalance)}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                <p className="text-slate-500">Total Pemasukan</p>
                <p className="mt-1 font-bold text-sky-600">
                  {formatRupiah(totalIncome)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                <p className="text-slate-500">Total Pengeluaran</p>
                <p className="mt-1 font-bold text-rose-700">
                  {formatRupiah(totalExpense)}
                </p>
              </div>
            </div>
          </section>
        )}

        <section
          className={`${
            FEATURES.finance ? "lg:col-span-3 " : ""
          }rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-sky-600" />
              Agenda &amp; Kegiatan Terdekat
            </h2>
            <Link
              href="/kabar?type=agenda"
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              Semua Agenda →
            </Link>
          </div>
          {upcomingAgendas.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Belum ada agenda terjadwal saat ini.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingAgendas.map((agenda) => (
                <Link
                  key={agenda.id}
                  href={`/kabar/${agenda.slug}`}
                  className="block rounded-xl border border-slate-100 bg-slate-50 p-3.5 hover:border-sky-200 hover:bg-sky-50/40 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800">
                      {agenda.category}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDate(agenda.event_date, true)}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold text-sm text-slate-900">
                    {agenda.title}
                  </p>
                  {agenda.event_location && (
                    <p className="mt-0.5 text-xs text-slate-500">
                      Lokasi: {agenda.event_location}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Kabar Terbaru */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Kabar &amp; Pengumuman Terbaru
          </h2>
          <Link
            href="/kabar"
            className="text-xs font-semibold text-sky-600 hover:underline"
          >
            Lihat Semua →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {latestPosts.map((post) => (
            <Link
              key={post.id}
              href={`/kabar/${post.slug}`}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs hover:border-sky-300 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700 capitalize">
                  {post.type} • {post.category}
                </span>
                <span className="text-slate-400">
                  {formatDate(post.created_at)}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 line-clamp-2">
                {post.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                {post.content}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Galeri Kegiatan Terbaru */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <Images className="h-5 w-5 text-sky-600" />
            Galeri Kegiatan RW
          </h2>
          <Link
            href="/galeri"
            className="text-xs font-semibold text-sky-600 hover:underline"
          >
            Semua Galeri →
          </Link>
        </div>
        {gallery.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
            Belum ada dokumentasi galeri kegiatan.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            {gallery.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href={`/galeri/${item.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:border-sky-300 transition-colors"
              >
                <div className="relative aspect-video bg-slate-100 overflow-hidden">
                  {item.image_urls?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_urls[0]}
                      alt={item.title}
                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Images className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-sky-600">
                      {item.category}
                    </span>
                    <span className="text-slate-400">
                      {formatDate(item.created_at)}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-2 group-hover:text-sky-600">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
