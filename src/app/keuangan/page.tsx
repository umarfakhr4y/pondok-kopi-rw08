import { notFound } from "next/navigation";
import { Wallet } from "lucide-react";
import { FEATURES } from "@/lib/features";
import { getFinanceTransactions } from "@/lib/data";
import { FinancePortalClient } from "@/components/modules/FinancePortalClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Transparansi Keuangan RW",
};

export default async function KeuanganPage() {
  if (!FEATURES.finance) {
    notFound();
  }

  const transactions = await getFinanceTransactions();

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Wallet className="h-6 w-6 text-sky-600" />
          Transparansi Keuangan RW 08
        </h1>
        <p className="text-sm text-slate-600">
          Laporan arus kas pemasukan, pengeluaran operasional, serta bukti nota
          secara terbuka untuk seluruh warga.
        </p>
      </div>

      <FinancePortalClient transactions={transactions} />
    </div>
  );
}
