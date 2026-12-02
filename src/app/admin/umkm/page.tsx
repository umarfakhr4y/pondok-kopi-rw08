import { createClient, getCurrentUserWithProfile } from "@/lib/supabase/server";
import { AdminUmkmClient } from "@/components/admin/AdminUmkmClient";
import type { UmkmListing } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminUmkmPage() {
  const supabase = await createClient();
  const { profile } = await getCurrentUserWithProfile();
  if (!supabase || !profile) return null;

  const { data } = await supabase
    .from("umkm_listings")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Moderasi &amp; CRUD UMKM Warga
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Setujui pendaftaran usaha warga agar tampil di direktori publik atau
          kelola daftar UMKM.
        </p>
      </div>
      <AdminUmkmClient
        items={(data as UmkmListing[] | null) ?? []}
        adminProfile={profile}
      />
    </div>
  );
}
