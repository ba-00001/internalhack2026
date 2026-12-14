import type { Metadata } from "next";
import { DM_Sans, Syne } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import { runtimeLabel } from "@/lib/runtime";
import "./globals.css";

const display = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const sans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Seasonal OHQ — Challenges for seasonal hackathons",
  description:
    "Hack Day-style OHQ Challenges for seasonal events: clear submit confirmations, Presage anti-bot, Solana easy login, Decisions gating.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} h-full`}>
      <body className="min-h-full bg-[var(--ohq-paper)] font-sans text-[var(--ohq-ink)] antialiased">
        <SiteHeader modeLabel={runtimeLabel()} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <footer className="border-t border-[var(--ohq-line)] py-6 text-center text-xs text-muted-foreground">
          MLH Internal Hackathon 2026 · hybrid local/cloud pilot · repo ba-00001/internalhack2026
        </footer>
        <Toaster />
      </body>
    </html>
  );
}
