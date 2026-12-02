import Link from "next/link";
import { Lock, LogIn, Megaphone } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { getPublicComplaints, getRwSettings } from "@/lib/data";
import { COMPLAINT_STATUS_META, cn, formatDate } from "@/lib/utils";
import { ComplaintForm } from "@/components/modules/ComplaintForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Aspirasi & Pengaduan Warga",
};

export default async function PengaduanPage() {
  const [{ profile }, complaints, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getPublicComplaints(),
    getRwSettings(),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-emerald-700" />
            Aspirasi &amp; Pengaduan Warga
          </h1>
          <p className="text-sm text-slate-600">
            Laporkan kendala fasilitas lingkungan, kebersihan, atau keamanan
            kepada pengurus RW 08.
          </p>
        </div>
        <Link
          href="/layanan/surat"
          className="text-xs font-semibold text-emerald-700 hover:underline"
        >
          ← Ke Layanan Surat Pengantar
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5">
          {!profile ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center space-y-3">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="font-bold text-slate-900">
                Login Untuk Mengirim Laporan
              </h2>
              <p className="text-xs text-slate-600">
                Masuk menggunakan akun warga RW 08 agar laporan Anda tercatat
                dan progres penanganannya dapat dipantau.
              </p>
              <Link
                href="/login?next=/layanan/pengaduan"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <LogIn className="h-4 w-4" />
                Masuk Akun Warga
              </Link>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
              <h2 className="font-bold text-slate-900">Buat Laporan Baru</h2>
              <ComplaintForm profile={profile} rtList={settings.rt_list} />
            </div>
          )}
        </section>

        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-bold text-slate-900">
            Daftar Aduan Publik Terbaru
          </h2>
          {complaints.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Belum ada aduan publik yang masuk.
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map((cmp) => {
                const statusMeta = COMPLAINT_STATUS_META[cmp.status];
                return (
                  <div
                    key={cmp.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-500">
                        {cmp.ticket_code} • {cmp.category}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-0.5 font-semibold",
                          statusMeta.className
                        )}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900">{cmp.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {cmp.description}
                    </p>
                    <p className="text-xs text-slate-500">
                      Lokasi: {cmp.location} • Pelapor:{" "}
                      {cmp.reporter_name ?? "Warga"} •{" "}
                      {formatDate(cmp.created_at)}
                    </p>
                    {cmp.photo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cmp.photo_url}
                        alt={cmp.title}
                        className="max-h-52 w-full rounded-xl object-cover border border-slate-100"
                      />
                    )}
                    {cmp.admin_response && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-xs text-emerald-900">
                        <strong>Tanggapan Pengurus:</strong> {cmp.admin_response}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
