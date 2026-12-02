import { getEmergencyContacts } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { AdminEmergencyClient } from "@/components/admin/AdminEmergencyClient";

export const dynamic = "force-dynamic";

export default async function AdminDaruratPage() {
  const [contacts, { profile }] = await Promise.all([
    getEmergencyContacts(true),
    getCurrentUserWithProfile(),
  ]);
  if (!profile) return null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          CRUD Kontak Darurat
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Kelola nomor penting pos security, puskesmas, ambulans, damkar, dan
          kepolisian.
        </p>
      </div>
      <AdminEmergencyClient contacts={contacts} adminProfile={profile} />
    </div>
  );
}
