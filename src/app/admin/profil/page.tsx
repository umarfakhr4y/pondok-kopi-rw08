import { getRwSettings } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { AdminProfileClient } from "@/components/admin/AdminProfileClient";

export const dynamic = "force-dynamic";

export default async function AdminProfilPage() {
  const [settings, { profile }] = await Promise.all([
    getRwSettings(),
    getCurrentUserWithProfile(),
  ]);
  if (!profile) return null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Pengaturan &amp; Profil RW
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Perbarui visi, misi, sejarah, tata tertib, dan cakupan RT.
        </p>
      </div>
      <AdminProfileClient settings={settings} adminProfile={profile} />
    </div>
  );
}
