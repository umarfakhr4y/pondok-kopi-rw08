import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "@/components/modules/AuthForms";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Masuk Akun",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const { profile } = await getCurrentUserWithProfile();

  if (profile) {
    redirect(profile.role === "admin" ? "/admin" : "/akun");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Masuk Portal RW 08
          </h1>
          <p className="text-xs text-slate-500">
            Masuk sebagai Warga untuk layanan surat &amp; aduan, atau sebagai
            Admin Pengurus RW.
          </p>
        </div>

        <LoginForm
          nextPath={next ?? "/"}
          supabaseReady={isSupabaseConfigured()}
        />
      </div>
    </div>
  );
}
