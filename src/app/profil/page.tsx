import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  FileDown,
  MapPin,
  ScrollText,
  Target,
  Users,
} from "lucide-react";
import { getRwSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profil, Visi & Misi RW",
};

export default async function ProfilPage() {
  const settings = await getRwSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-2xs space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {settings.rw_name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Kel. {settings.kelurahan}, Kec. {settings.kecamatan},{" "}
              {settings.kota}
            </p>
          </div>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          {settings.history}
        </p>
      </div>

      {/* Visi & Misi */}
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-emerald-800 font-bold">
            <Target className="h-5 w-5" />
            <h2>Visi</h2>
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">
            {settings.vision || "Visi RW belum diisi."}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-slate-900 font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            <h2>Misi</h2>
          </div>
          <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
            {settings.mission || "Misi RW belum diisi."}
          </div>
        </section>
      </div>

      {/* Cakupan Wilayah RT & Sekretariat */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-emerald-700" />
            Wilayah &amp; Sekretariat RW
          </h2>
          <Link
            href="/pengurus"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
          >
            <Users className="h-4 w-4" />
            Lihat Struktur Pengurus &amp; Ketua RT →
          </Link>
        </div>

        <p className="text-sm text-slate-600">
          <strong>Alamat Sekretariat:</strong> {settings.secretariat_address}
        </p>

        {settings.rt_list && settings.rt_list.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Cakupan Rukun Tetangga ({settings.rt_list.length} RT)
            </p>
            <div className="flex flex-wrap gap-2">
              {settings.rt_list.map((rt) => (
                <span
                  key={rt}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                >
                  RT {rt}
                </span>
              ))}
            </div>
          </div>
        )}

        {settings.map_embed_url && (
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <iframe
              src={settings.map_embed_url}
              title="Peta Sekretariat RW"
              className="h-64 w-full border-0"
              loading="lazy"
            />
          </div>
        )}
      </section>

      {/* Tata Tertib */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <ScrollText className="h-5 w-5 text-emerald-700" />
            Tata Tertib &amp; Peraturan Lingkungan
          </h2>
          {settings.rules_pdf_url && (
            <a
              href={settings.rules_pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              <FileDown className="h-3.5 w-3.5" />
              Unduh PDF
            </a>
          )}
        </div>
        <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
          {settings.rules_summary}
        </div>
      </section>
    </div>
  );
}
