import { createClient, getCurrentUserWithProfile } from "@/lib/supabase/server";
import { getLetterTypes } from "@/lib/data";
import { AdminLettersClient } from "@/components/admin/AdminLettersClient";
import type { LetterRequest } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminSuratPage() {
  const supabase = await createClient();
  const [{ profile }, letterTypes] = await Promise.all([
    getCurrentUserWithProfile(),
    getLetterTypes(true),
  ]);
  if (!supabase || !profile) return null;

  const { data: requests } = await supabase
    .from("letter_requests")
    .select("*, letter_types(name)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Manajemen Layanan Surat &amp; Jenis Surat
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Verifikasi lampiran KTP/KK warga, ubah status pengajuan, unggah surat
          hasil PDF, dan kelola daftar jenis surat.
        </p>
      </div>
      <AdminLettersClient
        requests={(requests as LetterRequest[] | null) ?? []}
        letterTypes={letterTypes}
        adminProfile={profile}
      />
    </div>
  );
}
