import type { Metadata } from "next";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/instrument-sans/700.css";
import "./globals.css";
import { Suspense, type ReactNode } from "react";
import { LoadingShell, Shell } from "@/components/Shell";
import { FactoryProvider } from "@/lib/useFactory";

export const metadata: Metadata = {
  title: "Imploa Factory",
  description: "Every teammate's coding agent, live, on one board.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full">
        <FactoryProvider>
          {/* Shell reads the URL; Suspense gives prerendering a static fallback. */}
          <Suspense fallback={<LoadingShell />}>
            <Shell>{children}</Shell>
          </Suspense>
        </FactoryProvider>
      </body>
    </html>
  );
}
