import { createClient, getCurrentUserWithProfile } from "@/lib/supabase/server";
import { AdminComplaintsClient } from "@/components/admin/AdminComplaintsClient";
import type { Complaint } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPengaduanPage() {
  const supabase = await createClient();
  const { profile } = await getCurrentUserWithProfile();
  if (!supabase || !profile) return null;

  const { data } = await supabase
    .from("complaints")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Manajemen Aspirasi &amp; Pengaduan Warga
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Perbarui status penanganan dan berikan tanggapan resmi kepada warga.
        </p>
      </div>
      <AdminComplaintsClient
        complaints={(data as Complaint[] | null) ?? []}
        adminProfile={profile}
      />
    </div>
  );
}
