import type { Metadata } from "next";
import { IBM_Plex_Mono, Source_Sans_3 } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { runtimeLabel } from "@/lib/runtime";
import "./globals.css";

const sans = Source_Sans_3({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "PrizeFit — MLH partner prize fit advisor",
  description:
    "Gemini Decision 1 ranks which MLH Internal Hackathon prizes your project should chase — Tools for MLHers, not another OHQ clone.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full`}>
      <body className="flex min-h-full flex-col overflow-x-clip bg-[var(--mlh-near-white)] font-sans text-[var(--mlh-near-black)] antialiased">
        <SiteHeader modeLabel={runtimeLabel()} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="mt-auto border-t border-[var(--mlh-light-gray)] bg-[var(--mlh-white)] py-6 text-center text-xs text-[var(--mlh-gray)]">
          PrizeFit · MLH Internal Hackathon 2026 · hybrid local/cloud · not affiliated with OHQ Challenges
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
