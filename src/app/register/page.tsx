import { redirect } from "next/navigation";
import { UserPlus } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { getRwSettings } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { RegisterForm } from "@/components/modules/AuthForms";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Daftar Akun Warga",
};

export default async function RegisterPage() {
  const [{ profile }, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getRwSettings(),
  ]);

  if (profile) {
    redirect("/akun");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Registrasi Akun Warga
          </h1>
          <p className="text-xs text-slate-500">
            Daftar sekali untuk mengajukan surat pengantar, laporan warga, dan
            mendaftarkan UMKM.
          </p>
        </div>

        <RegisterForm
          rtList={settings.rt_list}
          supabaseReady={isSupabaseConfigured()}
        />
      </div>
    </div>
  );
}
