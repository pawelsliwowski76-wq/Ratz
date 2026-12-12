"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useOffline } from "next/offline";
import { Download, Share, WifiOff } from "lucide-react";

/** Rejestruje service worker (tylko w produkcji — w dev przeszkadzałby przy przeładowaniach). */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}

/** Pasek u góry ekranu, gdy telefon traci zasięg. Next sam ponowi wysłanie wyniku po powrocie sieci. */
export function OfflineBanner() {
  const isOffline = useOffline();
  if (!isOffline) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-danger px-3 py-2 text-base font-semibold text-black"
    >
      <WifiOff className="size-5" aria-hidden />
      Brak zasięgu — zapis wyślemy, gdy sieć wróci
    </div>
  );
}

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type Platform = "server" | "installed" | "ios" | "other";

const noSubscribe = () => () => {};
function detectPlatform(): Platform {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (standalone) return "installed";
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ? "ios" : "other";
}

/** Przycisk „Zainstaluj aplikację” (Android/Chrome) albo instrukcja dla iPhone’a. */
export function InstallApp() {
  const platform = useSyncExternalStore<Platform>(noSubscribe, detectPlatform, () => "server");
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as InstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const mode = installed || platform === "installed" ? "installed" : promptEvent ? "prompt" : platform === "ios" ? "ios" : "none";
  if (mode === "installed" || mode === "none") return null;

  return (
    <section className="mt-8 rounded-lg border border-line bg-surface p-4">
      <h2 className="text-xl font-bold">Aplikacja na telefon</h2>
      {mode === "prompt" && promptEvent ? (
        <>
          <p className="mt-1 text-base text-muted">Dodaj RATZ do ekranu głównego — otworzy się jak zwykła aplikacja.</p>
          <button
            type="button"
            onClick={async () => {
              await promptEvent.prompt();
              await promptEvent.userChoice;
              setPromptEvent(null);
            }}
            className="mt-3 flex min-h-12 items-center gap-2 rounded-lg bg-accent px-4 font-bold text-accent-fg"
          >
            <Download className="size-5" aria-hidden />
            Zainstaluj aplikację
          </button>
        </>
      ) : (
        <p className="mt-1 text-base text-muted">
          W Safari stuknij <Share className="inline size-5 align-text-bottom text-fg" aria-label="Udostępnij" />{" "}
          <span className="text-fg">Udostępnij</span>, a potem{" "}
          <span className="text-fg">„Do ekranu początkowego”</span>.
        </p>
      )}
    </section>
  );
}
