import { ShieldAlert } from "lucide-react";
import { getEmergencyContacts } from "@/lib/data";
import { EmergencyClient } from "@/components/modules/EmergencyClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kontak Darurat 24 Jam",
};

export default async function DaruratPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const [{ kategori }, contacts] = await Promise.all([
    searchParams,
    getEmergencyContacts(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 space-y-1.5">
        <h1 className="text-xl sm:text-2xl font-bold text-rose-900 flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-rose-600" />
          Kontak Darurat &amp; Keamanan
        </h1>
        <p className="text-sm text-rose-800">
          Ketuk tombol <strong>Telepon Sekarang</strong> untuk panggilan cepat.
          Halaman ini otomatis tersimpan untuk akses saat offline.
        </p>
      </div>

      <EmergencyClient
        key={kategori || "all"}
        contacts={contacts}
        initialCategory={kategori || "all"}
      />
    </div>
  );
}
