import Link from "next/link";
import { FileText, Lock, LogIn } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { getLetterTypes, getRwSettings } from "@/lib/data";
import { LetterRequestForm } from "@/components/modules/LetterRequestForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Layanan Surat Pengantar Mandiri",
};

export default async function SuratPage() {
  const [{ profile }, letterTypes, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getLetterTypes(),
    getRwSettings(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="h-6 w-6 text-emerald-700" />
            Pengajuan Surat Pengantar
          </h1>
          <p className="text-sm text-slate-600">
            Ajukan surat keterangan atau pengantar RT/RW secara online dan
            pantau progresnya di akun Anda.
          </p>
        </div>
        <Link
          href="/layanan/pengaduan"
          className="text-xs font-semibold text-emerald-700 hover:underline"
        >
          Atau Buat Pengaduan Warga →
        </Link>
      </div>

      {!profile ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Login Warga Diperlukan
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Untuk menjaga keamanan data pribadi (KTP/KK) dan memudahkan
            pelacakan status surat, silakan masuk atau daftar akun warga
            terlebih dahulu.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/login?next=/layanan/surat"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <LogIn className="h-4 w-4" />
              Masuk Akun
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Daftar Warga
            </Link>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-2xs">
          <LetterRequestForm
            profile={profile}
            letterTypes={letterTypes}
            rtList={settings.rt_list}
          />
        </div>
      )}
    </div>
  );
}
