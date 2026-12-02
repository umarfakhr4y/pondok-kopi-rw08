"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Edit2,
  Loader2,
  Plus,
  Receipt,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction, uploadPublicAsset } from "@/lib/admin-client";
import { cn, formatDate, formatRupiah } from "@/lib/utils";
import type { FinanceTransaction, FinanceType, Profile } from "@/lib/types";

const FINANCE_CATEGORIES = [
  "Saldo Awal / Kas",
  "Iuran Warga / IPL",
  "Sumbangan / Donasi",
  "Keamanan (Security)",
  "Kebersihan & Lingkungan",
  "Operasional & Listrik",
  "Pembangunan & Perbaikan",
  "Sosial / PKK / Posyandu / DKM",
  "Lainnya",
];

export function AdminFinanceClient({
  transactions,
  adminProfile,
}: {
  transactions: FinanceTransaction[];
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [type, setType] = useState<FinanceType>("income");
  const [category, setCategory] = useState(FINANCE_CATEGORIES[1]);
  const [amount, setAmount] = useState("");
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setType("income");
    setCategory(FINANCE_CATEGORIES[1]);
    setAmount("");
    setTransactionDate(new Date().toISOString().slice(0, 10));
    setDescription("");
    setReceiptUrl("");
    setError(null);
  };

  const openEdit = (tx: FinanceTransaction) => {
    setEditingId(tx.id);
    setType(tx.type);
    setCategory(tx.category);
    setAmount(String(tx.amount));
    setTransactionDate(tx.transaction_date);
    setDescription(tx.description);
    setReceiptUrl(tx.receipt_url ?? "");
    setShowForm(true);
  };

  const handleUploadReceipt = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadPublicAsset("finance", file);
      setReceiptUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal unggah bukti.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const numericAmount = Number(amount);
      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        throw new Error("Nominal harus lebih dari 0.");
      }

      const supabase = createClient();
      const payload = {
        type,
        category,
        amount: Math.round(numericAmount),
        transaction_date: transactionDate,
        description: description.trim(),
        receipt_url: receiptUrl.trim() || null,
        created_by: adminProfile.id,
      };

      if (editingId) {
        const { error: err } = await supabase
          .from("finance_transactions")
          .update(payload)
          .eq("id", editingId);
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "update",
          entityType: "finance_transactions",
          entityId: editingId,
          details: { amount: payload.amount, type: payload.type },
        });
      } else {
        const { data, error: err } = await supabase
          .from("finance_transactions")
          .insert(payload)
          .select("id")
          .single();
        if (err) throw new Error(err.message);
        await logAdminAction({
          actorId: adminProfile.id,
          actorName: adminProfile.full_name,
          action: "create",
          entityType: "finance_transactions",
          entityId: data?.id,
          details: { amount: payload.amount, type: payload.type },
        });
      }

      setShowForm(false);
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tx: FinanceTransaction) => {
    if (!confirm(`Hapus transaksi "${tx.description}"?`)) return;
    const supabase = createClient();
    await supabase.from("finance_transactions").delete().eq("id", tx.id);
    await logAdminAction({
      actorId: adminProfile.id,
      actorName: adminProfile.full_name,
      action: "delete",
      entityType: "finance_transactions",
      entityId: tx.id,
      details: { description: tx.description, amount: tx.amount },
    });
    router.refresh();
  };

  const exportCsv = () => {
    const header = ["Tanggal", "Jenis", "Kategori", "Nominal", "Keterangan"];
    const rows = transactions.map((t) => [
      t.transaction_date,
      t.type === "income" ? "Pemasukan" : "Pengeluaran",
      `"${t.category.replace(/"/g, '""')}"`,
      String(t.amount),
      `"${t.description.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-kas-rw08-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs text-emerald-800">Saldo Kas</p>
          <p className="text-lg font-bold text-emerald-900">
            {formatRupiah(totalIncome - totalExpense)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Pemasukan</p>
          <p className="text-lg font-bold text-emerald-700">
            {formatRupiah(totalIncome)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total Pengeluaran</p>
          <p className="text-lg font-bold text-rose-700">
            {formatRupiah(totalExpense)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" />
          Catat Transaksi Kas
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-3 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              {editingId ? "Edit Transaksi Kas" : "Catat Transaksi Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Jenis Transaksi
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as FinanceType)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="income">Pemasukan</option>
                <option value="expense">Pengeluaran</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                {FINANCE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Tanggal
              </label>
              <input
                type="date"
                required
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Nominal (Rp)
              </label>
              <input
                type="number"
                required
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Contoh: 500000"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Bukti Nota / Kwitansi (Opsional)
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                <Upload className="h-3.5 w-3.5" />
                {uploading
                  ? "Mengunggah..."
                  : receiptUrl
                    ? "Ganti Nota"
                    : "Upload Nota"}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadReceipt(f);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Keterangan Transaksi
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {editingId ? "Simpan Perubahan" : "Simpan Transaksi"}
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs">
                <span
                  className={cn(
                    "rounded px-2 py-0.5 font-bold uppercase",
                    tx.type === "income"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  )}
                >
                  {tx.type === "income" ? "Masuk" : "Keluar"}
                </span>
                <span className="text-slate-500">{tx.category}</span>
                <span className="text-slate-400">
                  • {formatDate(tx.transaction_date)}
                </span>
              </div>
              <p className="font-medium text-sm text-slate-900">
                {tx.description}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {tx.receipt_url && (
                <a
                  href={tx.receipt_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                >
                  <Receipt className="h-4 w-4" />
                </a>
              )}
              <span
                className={cn(
                  "font-mono font-bold text-sm mr-2",
                  tx.type === "income" ? "text-emerald-700" : "text-rose-700"
                )}
              >
                {formatRupiah(Number(tx.amount))}
              </span>
              <button
                type="button"
                onClick={() => openEdit(tx)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(tx)}
                className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
