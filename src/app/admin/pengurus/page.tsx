import { getOrganizationMembers } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { AdminOrgClient } from "@/components/admin/AdminOrgClient";

export const dynamic = "force-dynamic";

export default async function AdminPengurusPage() {
  const [members, { profile }] = await Promise.all([
    getOrganizationMembers(true),
    getCurrentUserWithProfile(),
  ]);
  if (!profile) return null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          CRUD Struktur Kepengurusan &amp; Lembaga
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Kelola pengurus RW, Ketua RT, Karang Taruna, PKK, Posyandu, DKM, dan
          Tim Security.
        </p>
      </div>
      <AdminOrgClient members={members} adminProfile={profile} />
    </div>
  );
}
