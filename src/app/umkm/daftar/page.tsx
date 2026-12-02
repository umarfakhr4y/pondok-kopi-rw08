import Link from "next/link";
import { ArrowLeft, Lock, LogIn, Store } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { getRwSettings } from "@/lib/data";
import { UmkmRegisterForm } from "@/components/modules/UmkmRegisterForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Daftarkan UMKM Warga",
};

export default async function UmkmDaftarPage() {
  const [{ profile }, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getRwSettings(),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 space-y-6">
      <Link
        href="/umkm"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Direktori UMKM
      </Link>

      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Store className="h-6 w-6 text-emerald-700" />
          Daftarkan Usaha / Jasa Warga
        </h1>
        <p className="text-sm text-slate-600">
          Usaha Anda akan ditinjau oleh Admin RW terlebih dahulu sebelum tampil
          di direktori publik.
        </p>
      </div>

      {!profile ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Login Warga Diperlukan
          </h2>
          <p className="text-sm text-slate-600">
            Silakan masuk dengan akun warga untuk mendaftarkan usaha Anda.
          </p>
          <Link
            href="/login?next=/umkm/daftar"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <LogIn className="h-4 w-4" />
            Masuk Akun
          </Link>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-2xs">
          <UmkmRegisterForm profile={profile} rtList={settings.rt_list} />
        </div>
      )}
    </div>
  );
}
