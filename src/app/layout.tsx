import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/components/providers/app-provider";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "StartAnalyze — AI Autonomous Startup Validation & Intelligence System",
  description:
    "Multi-agent startup validation, market intelligence, competitor analysis, deterministic financial simulation, and investment committee deliberation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#11110F] text-[#F3F0E8]">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
