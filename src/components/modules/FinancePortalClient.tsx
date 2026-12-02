"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  Wallet,
} from "lucide-react";
import { cn, formatDate, formatRupiah } from "@/lib/utils";
import type { FinanceTransaction } from "@/lib/types";

export function FinancePortalClient({
  transactions,
}: {
  transactions: FinanceTransaction[];
}) {
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">(
    "all"
  );

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      if (t.transaction_date) set.add(t.transaction_date.slice(0, 7));
    });
    return Array.from(set).sort().reverse();
  }, [transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (
        monthFilter !== "all" &&
        !t.transaction_date.startsWith(monthFilter)
      ) {
        return false;
      }
      if (typeFilter !== "all" && t.type !== typeFilter) return false;
      return true;
    });
  }, [transactions, monthFilter, typeFilter]);

  const totalIncomeAll = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0),
    [transactions]
  );

  const totalExpenseAll = useMemo(
    () =>
      transactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0),
    [transactions]
  );

  const periodIncome = useMemo(
    () =>
      filtered
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0),
    [filtered]
  );

  const periodExpense = useMemo(
    () =>
      filtered
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0),
    [filtered]
  );

  const maxFlow = Math.max(periodIncome, periodExpense, 1);

  return (
    <div className="space-y-6">
      {/* Ringkasan Utama */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-700 p-5 text-white">
          <div className="flex items-center gap-2 text-emerald-100 text-xs font-medium">
            <Wallet className="h-4 w-4" />
            Saldo Kas RW Saat Ini
          </div>
          <p className="mt-2 text-2xl font-bold">
            {formatRupiah(totalIncomeAll - totalExpenseAll)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
            <ArrowDownLeft className="h-4 w-4 text-emerald-600" />
            Pemasukan ({monthFilter === "all" ? "Total" : monthFilter})
          </div>
          <p className="mt-2 text-xl font-bold text-emerald-700">
            {formatRupiah(periodIncome)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-medium">
            <ArrowUpRight className="h-4 w-4 text-rose-600" />
            Pengeluaran ({monthFilter === "all" ? "Total" : monthFilter})
          </div>
          <p className="mt-2 text-xl font-bold text-rose-700">
            {formatRupiah(periodExpense)}
          </p>
        </div>
      </div>

      {/* Visualisasi Perbandingan Arus Kas */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">
          Perbandingan Pemasukan vs Pengeluaran
        </h2>
        <div className="space-y-2.5 text-xs">
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="font-medium text-slate-600">Pemasukan</span>
              <span className="font-semibold text-emerald-700">
                {formatRupiah(periodIncome)}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${Math.round((periodIncome / maxFlow) * 100)}%` }}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="font-medium text-slate-600">Pengeluaran</span>
              <span className="font-semibold text-rose-700">
                {formatRupiah(periodExpense)}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-rose-500 transition-all"
                style={{ width: `${Math.round((periodExpense / maxFlow) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Buku Kas */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-slate-900">Buku Kas Umum</h2>
          <div className="flex flex-wrap gap-2">
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
            >
              <option value="all">Semua Bulan</option>
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "all" | "income" | "expense")
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
            >
              <option value="all">Semua Jenis</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Belum ada catatan transaksi untuk filter ini.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[10px] font-bold uppercase",
                        tx.type === "income"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      )}
                    >
                      {tx.type === "income" ? "Masuk" : "Keluar"}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {tx.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      • {formatDate(tx.transaction_date)}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">
                    {tx.description}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  {tx.receipt_url && (
                    <a
                      href={tx.receipt_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      <Receipt className="h-3.5 w-3.5" />
                      Nota
                    </a>
                  )}
                  <span
                    className={cn(
                      "text-sm font-bold font-mono",
                      tx.type === "income" ? "text-emerald-700" : "text-rose-700"
                    )}
                  >
                    {tx.type === "income" ? "+" : "-"}{" "}
                    {formatRupiah(Number(tx.amount))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
