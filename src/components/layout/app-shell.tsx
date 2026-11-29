"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Briefcase,
  Calculator,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Info,
  LayoutDashboard,
  Menu,
  Plus,
  Settings,
  Swords,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { Badge, Button } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const WORKSPACE_NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/validation", label: "New Validation", icon: Plus },
  { href: "/startups", label: "My Startups", icon: Briefcase },
  { href: "/agents", label: "Agent Activity", icon: Activity },
  { href: "/market", label: "Market Intelligence", icon: Globe },
  { href: "/competitors", label: "Competitor Analysis", icon: Swords },
  { href: "/financials", label: "Financial Simulator", icon: Calculator },
  { href: "/risks", label: "Risk Assessment", icon: AlertTriangle },
  { href: "/reports", label: "Reports & Insights", icon: FileText },
];

const BOTTOM_NAV = [
  { href: "/settings", label: "API Configuration", icon: Settings },
  { href: "/about", label: "About StartAnalyze", icon: Info },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    sessions,
    activeSession,
    selectSession,
    preferences,
    updatePreferences,
    liveValidation,
    exitDemoMode,
    toasts,
    dismissToast,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const collapsed = preferences.sidebarCollapsed;

  const currentNav =
    [...WORKSPACE_NAV, ...BOTTOM_NAV].find((n) => pathname.startsWith(n.href)) ??
    WORKSPACE_NAV[0];

  return (
    <div className="flex min-h-screen bg-[#11110F] text-[#F3F0E8]">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "no-print fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#30302A] bg-[#171714] transition-all duration-200 lg:static",
          collapsed ? "w-16" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between border-b border-[#30302A] px-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#D99A45] text-[#11110F] font-bold text-sm">
              <BarChart3 className="h-4 w-4" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-bold tracking-tight text-[#F3F0E8]">
                  StartAnalyze
                </div>
                <div className="truncate text-[11px] text-[#96938A]">
                  Startup Intelligence
                </div>
              </div>
            )}
          </Link>
          <button
            onClick={() => updatePreferences({ sidebarCollapsed: !collapsed })}
            className="hidden h-7 w-7 items-center justify-center rounded text-[#96938A] hover:bg-[#252520] hover:text-[#F3F0E8] lg:flex cursor-pointer"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={() => setMobileOpen(false)}
            className="flex h-7 w-7 items-center justify-center rounded text-[#96938A] hover:bg-[#252520] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Workspace Navigation */}
        <div className="flex-1 overflow-y-auto px-2.5 py-4">
          {!collapsed && (
            <div className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#6D6B64]">
              Workspace
            </div>
          )}
          <nav className="space-y-1">
            {WORKSPACE_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-[#D99A45]/15 text-[#D99A45] font-medium border border-[#D99A45]/25"
                      : "text-[#96938A] hover:bg-[#252520] hover:text-[#F3F0E8] border border-transparent"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {!collapsed && item.href === "/agents" && liveValidation.isRunning && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-[#D99A45] animate-pulse" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-[#30302A] px-2.5 py-3 space-y-1">
          {BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-[#D99A45]/15 text-[#D99A45] font-medium"
                    : "text-[#96938A] hover:bg-[#252520] hover:text-[#F3F0E8]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#30302A] bg-[#11110F]/90 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-[#30302A] bg-[#1E1E1A] text-[#F3F0E8] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#96938A] truncate">
              <span className="hidden sm:inline">StartAnalyze</span>
              <span className="hidden sm:inline text-[#6D6B64]">/</span>
              <span className="font-medium text-[#F3F0E8] truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {liveValidation.isRunning && (
              <Link href="/agents">
                <Badge tone="accent" className="animate-pulse cursor-pointer">
                  <Activity className="h-3 w-3" />
                  Stage {liveValidation.currentStage}/5 Running
                </Badge>
              </Link>
            )}

            {sessions.length > 0 && (
              <select
                value={activeSession?.id ?? ""}
                onChange={(e) => selectSession(e.target.value)}
                aria-label="Active startup validation"
                className="hidden max-w-[210px] truncate rounded-md border border-[#30302A] bg-[#1E1E1A] px-2.5 py-1.5 text-xs text-[#F3F0E8] focus:border-[#D99A45] focus:outline-none md:block"
              >
                {sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.isDemo ? "[DEMO] " : ""}
                    {s.input.startupName || s.input.startupIdea} (
                    {s.score?.overallScore ?? "-"})
                  </option>
                ))}
              </select>
            )}

            <Link href="/validation">
              <Button size="sm" variant="primary">
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Validation</span>
              </Button>
            </Link>
          </div>
        </header>

        {/* Demo Mode Banner */}
        {activeSession?.isDemo && (
          <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-[#D7AE66]/30 bg-[#D7AE66]/10 px-4 py-2 text-xs sm:px-6">
            <div className="flex items-center gap-2 text-[#D7AE66]">
              <span className="font-semibold">DEMO DATA — NOT LIVE RESEARCH:</span>
              <span className="text-[#F3F0E8]/90">
                Viewing illustrative pre-generated validation for AI-Powered Food Waste Marketplace (Indore, India).
              </span>
            </div>
            <Button size="sm" variant="outline" onClick={exitDemoMode}>
              Exit Demo & Start Real Validation
            </Button>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Container */}
      {toasts.length > 0 && (
        <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={cn(
                "flex items-start justify-between gap-3 rounded-lg border px-4 py-3 shadow-lg bg-[#1E1E1A]",
                t.tone === "error" && "border-[#D66F63]/50",
                t.tone === "success" && "border-[#8EAD83]/50",
                t.tone === "warning" && "border-[#D7AE66]/50",
                t.tone === "info" && "border-[#30302A]"
              )}
            >
              <div>
                <p className="text-xs font-semibold text-[#F3F0E8]">{t.title}</p>
                {t.description && (
                  <p className="mt-0.5 text-xs text-[#96938A]">{t.description}</p>
                )}
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-[#6D6B64] hover:text-[#F3F0E8]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
