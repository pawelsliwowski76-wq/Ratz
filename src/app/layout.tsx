import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "RATZ Shooting Center",
  description: "Dziennik postępów w strzelectwie taktycznym",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className="h-full antialiased">
      <body className="min-h-full flex flex-col text-lg">
        {/* Sesja jest czytana przy żądaniu, więc wszystko poniżej streamuje się za Suspense */}
        <Suspense>
          <AppHeader />
        </Suspense>
        <Suspense fallback={<p className="p-6 text-muted">Ładowanie…</p>}>{children}</Suspense>
      </body>
    </html>
  );
}
