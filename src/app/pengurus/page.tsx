import { Users } from "lucide-react";
import { getOrganizationMembers } from "@/lib/data";
import { OrgDirectoryClient } from "@/components/modules/OrgDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Struktur Kepengurusan & Lembaga",
};

export default async function PengurusPage() {
  const members = await getOrganizationMembers();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Users className="h-6 w-6 text-emerald-700" />
          Struktur Kepengurusan Lengkap
        </h1>
        <p className="text-sm text-slate-600">
          Daftar pengurus RW, Ketua RT, Karang Taruna, PKK, Posyandu, DKM, dan
          Tim Security RW 08 Pondok Kopi.
        </p>
      </div>

      <OrgDirectoryClient members={members} />
    </div>
  );
}
