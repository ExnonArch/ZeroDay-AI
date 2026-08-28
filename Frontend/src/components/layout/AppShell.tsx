import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  ChevronDown,
  Cloud,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Network,
  Play,
  Settings2,
  Trophy,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { LogoMark, LogoWordmark } from "@/components/brand/Logo";
import { GeminiLogo, GoogleCloudLogo } from "@/components/brand/Logos";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { tourStore } from "@/lib/tourStore";
import { StatusTicker } from "@/components/layout/StatusTicker";
import { useZeoState, zeoStore } from "@/lib/zeoStore";

const NAV = [
  { to: "/overview", label: "Overview", icon: LayoutDashboard },
  { to: "/fleet-topology", label: "Fleet Map", icon: Network },
  { to: "/agent-logs", label: "Audit Logs", icon: Activity },
  { to: "/simulator", label: "Simulator", icon: FlaskConical },
  { to: "/cloud-status", label: "Cloud", icon: Cloud },
  { to: "/settings", label: "Guardrails", icon: Settings2 },
] as const;

const MODELS = [
  {
    id: "flash-gemma",
    label: "Primary: Gemini 3.5 Flash + Pre-Filter: Gemma 3",
    short: "Gemini 3.5 Flash + Gemma 3",
  },
  {
    id: "pro",
    label: "Primary: Gemini 3.5 Pro (Deep Reasoning)",
    short: "Gemini 3.5 Pro",
  },
  {
    id: "vertex",
    label: "Primary: Vertex AI Cloud Run Gateway",
    short: "Vertex AI Gateway",
  },
] as const;


export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { model } = useZeoState();

  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="relative min-h-screen w-full">
      <div className="aurora-bg" aria-hidden />
      {/* Top navigation */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/70 backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[image:var(--gradient-primary)] opacity-40" />

        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/overview" className="group flex min-w-0 shrink-0 items-center gap-2.5">
            <span className="relative grid size-9 shrink-0 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-105">
              <span className="absolute inset-0 rounded-2xl bg-[image:var(--gradient-primary)] opacity-25 blur-md transition-opacity group-hover:opacity-50" />
              <LogoMark className="relative size-9" />
            </span>
            <span className="min-w-0">
              <LogoWordmark className="block whitespace-nowrap" />
              <span className="block whitespace-nowrap text-[11px] text-muted-foreground">
                ZeoDay engine
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success whitespace-nowrap lg:flex">
              <span className="size-1.5 rounded-full bg-success live-dot" />
              All systems protected
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1.5 rounded-full border-border/70 bg-surface/60 px-2.5 text-[11px] font-medium"
                >
                  <GeminiLogo className="size-3.5" />
                  <span className="hidden max-w-[160px] truncate sm:inline">
                    {MODELS.find((m) => m.id === model)?.short}
                  </span>
                  <ChevronDown className="size-3.5 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[320px]">
                <DropdownMenuLabel className="text-xs">Model routing</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={model} onValueChange={(v) => zeoStore.setModel(v)}>
                  {MODELS.map((m) => (
                    <DropdownMenuRadioItem key={m.id} value={m.id} className="text-xs">
                      {m.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled className="text-[11px] text-muted-foreground">
                  Served via Vertex AI on Cloud Run · us-central1
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              size="sm"
              onClick={() => tourStore.start()}
              className="h-7 gap-1.5 rounded-full bg-[image:var(--gradient-primary)] px-2.5 text-[11px] font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
            >
              <Play className="size-3.5" />
              <span className="hidden sm:inline">Start Live Demo Walkthrough</span>
              <span className="sm:hidden">Demo</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {/* Secondary bar: primary nav + context badges */}
        <div className="border-t border-border/60 bg-surface/30">
          <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-1.5 sm:px-6">
            <nav className="hidden items-center gap-1 lg:flex">
              {NAV.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "group/nav relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium transition-all duration-300",
                      active
                        ? "bg-primary/15 text-foreground shadow-[0_0_0_1px_color-mix(in_oklab,var(--primary)_35%,transparent)]"
                        : "text-muted-foreground hover:bg-surface-2/60 hover:text-foreground",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "size-4 transition-transform duration-300 group-hover/nav:scale-110",
                        active ? "text-primary" : "opacity-70",
                      )}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="ml-auto flex min-w-0 items-center gap-1.5 overflow-x-auto">
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-[11px] font-medium text-warning">
                <Trophy className="size-3.5" />
                Track: Fortified Enterprise Fleet
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-agent/30 bg-agent/10 px-2.5 py-1 text-[11px] font-medium text-agent">
                <GoogleCloudLogo className="size-3.5" />
                Infra: Google Cloud Run
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                <GeminiLogo className="size-3.5" />
                Engine: Gemini 3.5
              </span>
            </div>
          </div>
        </div>




        {mobileOpen && (
          <nav className="border-t border-border/70 px-4 py-2 lg:hidden">
            {NAV.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                    active
                      ? "bg-primary/15 text-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  <item.icon className={cn("size-4", active && "text-primary")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </header>

      <main className="page-guides relative mx-auto max-w-[1400px] px-4 py-6 pb-16 sm:px-6 sm:py-8 sm:pb-16">
        <div className="blueprint pointer-events-none absolute inset-0 -z-10 opacity-[0.35]" aria-hidden />

        <div key={pathname} className="rise-in mb-6">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                <span className="inline-block h-px w-6 bg-[image:var(--gradient-primary)]" />
                ZeoDay-AI Console
              </p>
              <h1 className="mt-1 truncate font-display text-2xl font-bold sm:text-3xl">
                <span className="text-gradient">{title}</span>
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
            </div>
          </div>
          <div className="hairline mt-5" aria-hidden />
        </div>

        {children}

        {/* Closing rule for the page */}
        <div className="mt-10">
          <div className="hairline" aria-hidden />
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-success live-dot" />
              {title}
            </span>
            <span className="rule-line hidden sm:block" aria-hidden />
            <span className="font-mono normal-case tracking-normal">
              ZeoDay-AI · Gemini 3.5 · Cloud Run us-central1
            </span>
          </div>
        </div>
      </main>



      <StatusTicker />
    </div>
  );
}
