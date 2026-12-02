"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { logAdminAction, uploadPublicAsset } from "@/lib/admin-client";
import type { Profile, RwSettings } from "@/lib/types";

export function AdminProfileClient({
  settings,
  adminProfile,
}: {
  settings: RwSettings;
  adminProfile: Profile;
}) {
  const router = useRouter();
  const [rwName, setRwName] = useState(settings.rw_name);
  const [kelurahan, setKelurahan] = useState(settings.kelurahan);
  const [kecamatan, setKecamatan] = useState(settings.kecamatan);
  const [kota, setKota] = useState(settings.kota);
  const [tagline, setTagline] = useState(settings.tagline);
  const [vision, setVision] = useState(settings.vision);
  const [mission, setMission] = useState(settings.mission);
  const [history, setHistory] = useState(settings.history);
  const [rulesSummary, setRulesSummary] = useState(settings.rules_summary);
  const [rulesPdfUrl, setRulesPdfUrl] = useState(settings.rules_pdf_url ?? "");
  const [secretariatAddress, setSecretariatAddress] = useState(
    settings.secretariat_address
  );
  const [mapEmbedUrl, setMapEmbedUrl] = useState(settings.map_embed_url ?? "");
  const [officialWhatsapp, setOfficialWhatsapp] = useState(
    settings.official_whatsapp ?? ""
  );
  const [officialEmail, setOfficialEmail] = useState(
    settings.official_email ?? ""
  );
  const [rtListText, setRtListText] = useState(
    (settings.rt_list ?? []).join(", ")
  );
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleUploadPdf = async (file: File) => {
    setUploadingPdf(true);
    try {
      const url = await uploadPublicAsset("rules", file);
      setRulesPdfUrl(url);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Gagal unggah PDF");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    const parsedRt = rtListText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("rw_settings")
        .update({
          rw_name: rwName.trim(),
          kelurahan: kelurahan.trim(),
          kecamatan: kecamatan.trim(),
          kota: kota.trim(),
          tagline: tagline.trim(),
          vision: vision.trim(),
          mission: mission.trim(),
          history: history.trim(),
          rules_summary: rulesSummary.trim(),
          rules_pdf_url: rulesPdfUrl.trim() || null,
          secretariat_address: secretariatAddress.trim(),
          map_embed_url: mapEmbedUrl.trim() || null,
          official_whatsapp: officialWhatsapp.trim() || null,
          official_email: officialEmail.trim() || null,
          rt_list: parsedRt,
        })
        .eq("id", 1);

      if (error) throw new Error(error.message);

      await logAdminAction({
        actorId: adminProfile.id,
        actorName: adminProfile.full_name,
        action: "update",
        entityType: "rw_settings",
        entityId: "1",
        details: { rw_name: rwName.trim() },
      });

      setMsg("Profil RW berhasil disimpan.");
      router.refresh();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
    >
      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
          {msg}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Nama RW
          </label>
          <input
            type="text"
            required
            value={rwName}
            onChange={(e) => setRwName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Tagline
          </label>
          <input
            type="text"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Kelurahan
          </label>
          <input
            type="text"
            value={kelurahan}
            onChange={(e) => setKelurahan(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Kecamatan
          </label>
          <input
            type="text"
            value={kecamatan}
            onChange={(e) => setKecamatan(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Kota
          </label>
          <input
            type="text"
            value={kota}
            onChange={(e) => setKota(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Visi RW
        </label>
        <textarea
          rows={2}
          value={vision}
          onChange={(e) => setVision(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Misi RW
        </label>
        <textarea
          rows={4}
          value={mission}
          onChange={(e) => setMission(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Sejarah / Deskripsi Wilayah
        </label>
        <textarea
          rows={3}
          value={history}
          onChange={(e) => setHistory(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Ringkasan Tata Tertib RW
        </label>
        <textarea
          rows={4}
          value={rulesSummary}
          onChange={(e) => setRulesSummary(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            PDF Tata Tertib (URL atau Unggah)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={rulesPdfUrl}
              onChange={(e) => setRulesPdfUrl(e.target.value)}
              placeholder="https://..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              {uploadingPdf ? "..." : "Upload"}
              <input
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadPdf(file);
                }}
              />
            </label>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Daftar RT (pisahkan dengan koma)
          </label>
          <input
            type="text"
            value={rtListText}
            onChange={(e) => setRtListText(e.target.value)}
            placeholder="01, 02, 03, ..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-xs font-semibold text-slate-700">
          Alamat Sekretariat RW
        </label>
        <input
          type="text"
          value={secretariatAddress}
          onChange={(e) => setSecretariatAddress(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            WhatsApp Resmi RW
          </label>
          <input
            type="text"
            value={officialWhatsapp}
            onChange={(e) => setOfficialWhatsapp(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Email Resmi
          </label>
          <input
            type="email"
            value={officialEmail}
            onChange={(e) => setOfficialEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            URL Embed Google Maps (Opsional)
          </label>
          <input
            type="text"
            value={mapEmbedUrl}
            onChange={(e) => setMapEmbedUrl(e.target.value)}
            placeholder="https://www.google.com/maps/embed?..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      >
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Simpan Perubahan Profil RW
      </button>
    </form>
  );
}
