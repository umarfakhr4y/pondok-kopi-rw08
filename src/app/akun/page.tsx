import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentUserWithProfile } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getRwSettings } from "@/lib/data";
import { CitizenAccountClient } from "@/components/modules/CitizenAccountClient";
import type { Complaint, LetterRequest, UmkmListing } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Akun Warga",
};

export default async function AkunPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; created?: string }>;
}) {
  const { tab, created } = await searchParams;

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center space-y-3">
          <h1 className="font-bold text-slate-900">
            Akun Warga Membutuhkan Supabase
          </h1>
          <p className="text-sm text-slate-600">
            Isi <code>.env.local</code> dengan URL dan Anon Key Supabase untuk
            mengaktifkan login &amp; riwayat layanan warga.
          </p>
          <Link
            href="/"
            className="inline-block rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const [{ user, profile }, settings] = await Promise.all([
    getCurrentUserWithProfile(),
    getRwSettings(),
  ]);

  if (!user || !profile) {
    redirect("/login?next=/akun");
  }

  const supabase = await createClient();
  const [lettersRes, complaintsRes, umkmRes] = await Promise.all([
    supabase!
      .from("letter_requests")
      .select("*, letter_types(name)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase!
      .from("complaints")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase!
      .from("umkm_listings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <CitizenAccountClient
        profile={profile}
        rtList={settings.rt_list}
        letters={(lettersRes.data as LetterRequest[] | null) ?? []}
        complaints={(complaintsRes.data as Complaint[] | null) ?? []}
        umkms={(umkmRes.data as UmkmListing[] | null) ?? []}
        initialTab={tab ?? "surat"}
        createdBanner={created}
      />
    </div>
  );
}
