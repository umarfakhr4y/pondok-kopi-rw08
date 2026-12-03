import Link from "next/link";
import { Lock, LogIn, Users } from "lucide-react";
import { getOrganizationMembers } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { OrgDirectoryClient } from "@/components/modules/OrgDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Struktur Kepengurusan & Lembaga",
};

export default async function PengurusPage() {
  const [members, { user }] = await Promise.all([
    getOrganizationMembers(),
    getCurrentUserWithProfile(),
  ]);

  const isAuthenticated = Boolean(user);
  const safeMembers = isAuthenticated
    ? members
    : members.map((m) => ({ ...m, phone: null }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-6 w-6 text-sky-600" />
          Struktur Kepengurusan Lengkap
        </h1>
        <p className="text-sm text-slate-600">
          Daftar pengurus RW, Ketua RT, Karang Taruna, PKK, Posyandu, DKM, dan
          Tim Security RW 08 Pondok Kopi.
        </p>
      </div>

      {!isAuthenticated && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Lock className="h-5 w-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-sky-950">
                Ingin Menghubungi Pengurus? Silakan Masuk Terlebih Dahulu
              </p>
              <p className="text-xs text-sky-800 leading-relaxed">
                Demi menjaga privasi pengurus dan keamanan data, nomor telepon
                serta tombol WhatsApp hanya ditampilkan untuk warga yang sudah
                login.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/login?next=/pengurus"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              Masuk Akun
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center rounded-xl border border-sky-200 bg-white px-4 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100/60 transition-colors"
            >
              Daftar Warga
            </Link>
          </div>
        </div>
      )}

      <OrgDirectoryClient
        members={safeMembers}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}
