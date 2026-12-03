import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getRwSettings } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PwaProvider } from "@/components/layout/PwaProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Portal RW 08 Pondok Kopi",
    template: "%s | Portal RW 08 Pondok Kopi",
  },
  description:
    "Portal Informasi Publik, Layanan Administrasi Mandiri, Transparansi Keuangan & Pemberdayaan Komunitas RW 08 Pondok Kopi.",
  applicationName: "RW 08 Pondok Kopi",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "RW 08 Kopi",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0284c7",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, auth] = await Promise.all([
    getRwSettings(),
    getCurrentUserWithProfile(),
  ]);

  const supabaseReady = isSupabaseConfigured();

  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <PwaProvider />
        {!supabaseReady && (
          <div className="bg-slate-900 px-4 py-1.5 text-center text-[11px] text-slate-200">
            Mode Preview Lokal (Data Contoh). Isi{" "}
            <code className="rounded bg-slate-800 px-1 py-0.5 text-sky-300">
              .env.local
            </code>{" "}
            dengan kredensial Supabase untuk mengaktifkan database &amp; login.
          </div>
        )}
        <Header settings={settings} profile={auth.profile} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
        <MobileBottomNav />
      </body>
    </html>
  );
}
