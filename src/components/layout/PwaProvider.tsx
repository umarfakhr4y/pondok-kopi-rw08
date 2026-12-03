"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "rw08_pwa_banner_dismissed_at";

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function PwaProvider() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosBanner, setShowIosBanner] = useState(false);
  const [showIosSteps, setShowIosSteps] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  const isOffline = useSyncExternalStore(
    subscribeOnlineStatus,
    () => !navigator.onLine,
    () => false
  );

  useEffect(() => {
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    if ("serviceWorker" in navigator) {
      if (isLocalhost) {
        // Bersihkan Service Worker & cache lama di mode dev localhost agar JS tidak basi
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => regs.forEach((r) => r.unregister()))
          .catch(() => {});
        if ("caches" in window) {
          caches
            .keys()
            .then((keys) => keys.forEach((k) => caches.delete(k)))
            .catch(() => {});
        }
      } else {
        navigator.serviceWorker
          .register("/sw.js")
          .then((reg) => reg.update().catch(() => {}))
          .catch(() => {
            // Silent fallback jika browser memblokir SW
          });
      }
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    const rafId = window.requestAnimationFrame(() => {
      let isRecentlyDismissed = false;
      try {
        const saved = localStorage.getItem(DISMISS_KEY);
        if (saved && Date.now() - Number(saved) < 7 * 86400000) {
          isRecentlyDismissed = true;
        }
      } catch {
        // ignore
      }
      setDismissed(isRecentlyDismissed);

      if (!isStandalone && !isRecentlyDismissed) {
        const ua = window.navigator.userAgent;
        const isIos = /iPad|iPhone|iPod/.test(ua);
        const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
        if (isIos && isSafari) {
          setShowIosBanner(true);
        }
      }
    });

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      if (!isStandalone) {
        setDeferredPrompt(e as BeforeInstallPromptEvent);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    setShowIosBanner(false);
    setDeferredPrompt(null);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <>
      {isOffline && (
        <div className="bg-amber-600 px-4 py-1.5 text-center text-xs font-medium text-white flex items-center justify-center gap-2">
          <WifiOff className="h-3.5 w-3.5" />
          <span>Mode Offline — Data kontak darurat tetap dapat diakses.</span>
        </div>
      )}

      {!dismissed && (deferredPrompt || showIosBanner) && (
        <div className="border-b border-sky-200 bg-sky-50 px-4 py-2.5 text-sky-950">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icons/icon-192x192.png"
                alt="RW 08 Pondok Kopi"
                className="h-9 w-9 shrink-0 rounded-xl border border-sky-200 bg-white object-contain p-0.5"
              />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold truncate">
                  Pasang Aplikasi RW 08 Pondok Kopi
                </p>
                <p className="text-[11px] sm:text-xs text-sky-800 truncate">
                  {deferredPrompt
                    ? "Akses lebih cepat dari layar utama Android/Desktop."
                    : "Buka di layar utama iPhone/iPad seperti aplikasi."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {deferredPrompt ? (
                <button
                  type="button"
                  onClick={handleAndroidInstall}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  Install
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowIosSteps((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Share className="h-3.5 w-3.5" />
                  Cara Pasang
                </button>
              )}
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Tutup banner instalasi"
                className="rounded-lg p-1 text-sky-600 hover:bg-sky-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {showIosSteps && (
            <div className="mx-auto mt-2.5 max-w-6xl rounded-xl border border-sky-200 bg-white p-3 text-xs text-slate-700 space-y-1">
              <p className="font-semibold text-slate-900">
                Panduan Instalasi di iOS (Safari):
              </p>
              <p>
                1. Ketuk ikon <strong>Bagikan (Share)</strong> di bilah bawah
                atau atas Safari.
              </p>
              <p>
                2. Gulir ke bawah lalu pilih{" "}
                <strong>&ldquo;Tambah ke Layar Utama&rdquo; (Add to Home Screen)</strong>.
              </p>
              <p>
                3. Ketuk <strong>Tambah (Add)</strong> di pojok kanan atas.
              </p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
