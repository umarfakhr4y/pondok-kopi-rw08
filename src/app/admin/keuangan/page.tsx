import { notFound } from "next/navigation";
import { FEATURES } from "@/lib/features";
import { getFinanceTransactions } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { AdminFinanceClient } from "@/components/admin/AdminFinanceClient";

export const dynamic = "force-dynamic";

export default async function AdminKeuanganPage() {
  if (!FEATURES.finance) {
    notFound();
  }

  const [transactions, { profile }] = await Promise.all([
    getFinanceTransactions(),
    getCurrentUserWithProfile(),
  ]);
  if (!profile) return null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          CRUD Keuangan &amp; Kas RW
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Catat pemasukan iuran, pengeluaran operasional, unggah bukti nota,
          dan export laporan kas.
        </p>
      </div>
      <AdminFinanceClient transactions={transactions} adminProfile={profile} />
    </div>
  );
}
