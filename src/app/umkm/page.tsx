import Link from "next/link";
import { PlusCircle, Store } from "lucide-react";
import { getPublicUmkmListings } from "@/lib/data";
import { UmkmDirectoryClient } from "@/components/modules/UmkmDirectoryClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Direktori UMKM & Jasa Warga",
};

export default async function UmkmPage() {
  const items = await getPublicUmkmListings();

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Store className="h-6 w-6 text-emerald-700" />
            Direktori UMKM &amp; Jasa Warga
          </h1>
          <p className="text-sm text-slate-600">
            Dukung ekonomi lokal dengan berbelanja dari usaha dan jasa milik
            tetangga RW 08 Pondok Kopi.
          </p>
        </div>

        <Link
          href="/umkm/daftar"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <PlusCircle className="h-4 w-4" />
          Daftarkan Usaha Saya
        </Link>
      </div>

      <UmkmDirectoryClient items={items} />
    </div>
  );
}
