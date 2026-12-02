"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileDown,
  FileText,
  LogOut,
  Megaphone,
  Save,
  ShieldCheck,
  Store,
  UserCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  COMPLAINT_STATUS_META,
  LETTER_STATUS_META,
  UMKM_STATUS_META,
  cn,
  formatDate,
} from "@/lib/utils";
import type {
  Complaint,
  LetterRequest,
  Profile,
  UmkmListing,
} from "@/lib/types";

export function CitizenAccountClient({
  profile,
  rtList,
  letters,
  complaints,
  umkms,
  initialTab,
  createdBanner,
}: {
  profile: Profile;
  rtList: string[];
  letters: LetterRequest[];
  complaints: Complaint[];
  umkms: UmkmListing[];
  initialTab: string;
  createdBanner?: string;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"surat" | "pengaduan" | "umkm" | "profil">(
    initialTab === "pengaduan" ||
      initialTab === "umkm" ||
      initialTab === "profil"
      ? initialTab
      : "surat"
  );

  const [fullName, setFullName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [rtNumber, setRtNumber] = useState(profile.rt_number ?? rtList[0] ?? "01");
  const [houseAddress, setHouseAddress] = useState(profile.house_address ?? "");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.assign("/");
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMsg(null);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        phone: phone.trim(),
        rt_number: rtNumber,
        house_address: houseAddress.trim(),
      })
      .eq("id", profile.id);

    setSaving(false);
    setSaveMsg(
      error ? `Gagal menyimpan: ${error.message}` : "Profil berhasil diperbarui."
    );
    router.refresh();
  };

  const handleDownloadPrivate = async (path: string) => {
    const res = await fetch(
      `/api/files/signed-url?path=${encodeURIComponent(path)}`
    );
    const data = await res.json();
    if (data.url) {
      window.open(data.url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="space-y-6">
      {createdBanner && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          {createdBanner === "umkm"
            ? "Pendaftaran UMKM berhasil dikirim dan sedang menunggu moderasi Admin RW."
            : `Pengajuan berhasil dikirim dengan nomor tiket ${createdBanner}. Pantau statusnya di bawah ini.`}
        </div>
      )}

      {/* Header Profil Ringkas */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <UserCircle2 className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900">
                {profile.full_name}
              </h1>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 uppercase">
                {profile.role}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {profile.email} • RT {profile.rt_number ?? "-"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {profile.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <ShieldCheck className="h-4 w-4" />
              Buka Panel Admin
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "surat", label: `Surat (${letters.length})`, icon: FileText },
          {
            key: "pengaduan",
            label: `Pengaduan (${complaints.length})`,
            icon: Megaphone,
          },
          { key: "umkm", label: `UMKM (${umkms.length})`, icon: Store },
          { key: "profil", label: "Edit Profil", icon: UserCircle2 },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() =>
                setActiveTab(
                  tab.key as "surat" | "pengaduan" | "umkm" | "profil"
                )
              }
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors",
                activeTab === tab.key
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === "surat" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              Riwayat Pengajuan Surat
            </h2>
            <Link
              href="/layanan/surat"
              className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              + Ajukan Surat Baru
            </Link>
          </div>
          {letters.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Anda belum pernah mengajukan surat pengantar.
            </div>
          ) : (
            letters.map((item) => {
              const meta = LETTER_STATUS_META[item.status];
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-600">
                      {item.ticket_code} • {formatDate(item.created_at, true)}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 font-semibold",
                        meta.className
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">
                    {item.letter_types?.name ?? "Surat Pengantar"}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Keperluan: {item.purpose}
                  </p>
                  {item.admin_note && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                      <strong>Catatan Pengurus:</strong> {item.admin_note}
                    </div>
                  )}
                  {item.result_file_path && (
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadPrivate(item.result_file_path!)
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <FileDown className="h-4 w-4" />
                      Unduh Surat Hasil (PDF)
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === "pengaduan" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">
              Riwayat Laporan &amp; Aspirasi
            </h2>
            <Link
              href="/layanan/pengaduan"
              className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              + Buat Laporan Baru
            </Link>
          </div>
          {complaints.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Belum ada pengaduan yang Anda kirim.
            </div>
          ) : (
            complaints.map((cmp) => {
              const meta = COMPLAINT_STATUS_META[cmp.status];
              return (
                <div
                  key={cmp.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-2xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-500">
                      {cmp.ticket_code} • {cmp.category}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 font-semibold",
                        meta.className
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{cmp.title}</h3>
                  <p className="text-xs text-slate-600">{cmp.description}</p>
                  {cmp.admin_response && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-xs text-emerald-900">
                      <strong>Tanggapan Pengurus:</strong> {cmp.admin_response}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === "umkm" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Usaha UMKM Saya</h2>
            <Link
              href="/umkm/daftar"
              className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              + Daftarkan Usaha
            </Link>
          </div>
          {umkms.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Anda belum mendaftarkan usaha UMKM.
            </div>
          ) : (
            umkms.map((u) => {
              const meta = UMKM_STATUS_META[u.status];
              return (
                <div
                  key={u.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 space-y-1.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-500">
                      {u.category}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 font-semibold",
                        meta.className
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">
                    {u.business_name}
                  </h3>
                  <p className="text-xs text-slate-600">{u.description}</p>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === "profil" && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 max-w-xl"
        >
          <h2 className="font-bold text-slate-900">Perbarui Profil Warga</h2>
          {saveMsg && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
              {saveMsg}
            </div>
          )}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                No. HP / WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                RT
              </label>
              <select
                value={rtNumber}
                onChange={(e) => setRtNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
              >
                {rtList.map((rt) => (
                  <option key={rt} value={rt}>
                    RT {rt}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Alamat Rumah
            </label>
            <input
              type="text"
              value={houseAddress}
              onChange={(e) => setHouseAddress(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      )}
    </div>
  );
}
