import { ChatInterface } from "@/components/ChatInterface";
import { createFileRoute } from "@tanstack/react-router";
import { Bot, DollarSign, Gauge, ShieldAlert, Sparkles } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { useZeoState } from "@/lib/zeoStore";
import { KpiCard } from "@/components/overview/KpiCard";
import { ThreatCategoryChart, ThreatRevenueChart } from "@/components/overview/Charts";
import { LiveSecurityFeed } from "@/components/overview/LiveSecurityFeed";

export const Route = createFileRoute("/overview")({
  head: () => ({
    meta: [
      { title: "Executive Overview — ZeoDay-AI" },
      {
        name: "description",
        content:
          "Real-time executive view of revenue protected, threats blocked and AI agent guardrail health across your enterprise pipelines.",
      },
      { property: "og:title", content: "Executive Overview — ZeoDay-AI" },
      {
        property: "og:description",
        content:
          "Revenue protected, threats blocked and agent guardrail health in one live security command center.",
      },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const { scans } = useZeoState();
  const liveBlocked = scans.filter((s) => s.verdict !== "ALLOWED").length;
  const criticals = scans.filter((s) => s.severity === "Critical").length;
  const threatsBlocked = 1284 + liveBlocked;
  const revenueProtected = 142500 + liveBlocked * 4150;
  const riskScore = Math.max(72, 98 - criticals * 2);

  return (
    <AppShell
      title="Executive Overview"
      subtitle="ZeoDay is monitoring 12 autonomous agents across 6 revenue services"
    >
      {/* Bento grid */}
      <div data-tour="bento-grid" className="stagger-in grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Revenue Protected"
          value={`$${revenueProtected.toLocaleString("en-US")}`}
          trend="+14% this week"
          caption={liveBlocked ? `${liveBlocked} live scans included` : "vs. $124,900 last week"}
          icon={DollarSign}
          tone="success"
        />
        <KpiCard
          label="Threats Blocked"
          value={threatsBlocked.toLocaleString("en-US")}
          trend="+9.2% this week"
          caption={criticals ? `${criticals} critical intercepted live` : "98.4% auto-remediated"}
          icon={ShieldAlert}
          tone="threat"
        />
        <KpiCard
          label="Active Guardrails"
          value="12/12"
          trend="+2 agents"
          caption="All policies attested"
          icon={Bot}
          tone="agent"
        />
        <KpiCard
          label="Pipeline Risk Score"
          value={`${riskScore}/100`}
          trend="+3 pts this week"
          caption={riskScore >= 92 ? "Risk posture: Low" : "Risk posture: Elevated"}
          icon={Gauge}
          tone="primary"
        />

        {/* Hero tile */}
        <div className="bento-tile tile-edge lift-hover col-span-1 p-6 md:col-span-2 xl:col-span-2">
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-[0.18]" />
          <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[image:var(--gradient-primary)] opacity-20 blur-3xl float-slow" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
              <Sparkles className="size-3 animate-pulse" />
              Signature set v2026.08.3
            </span>

            <h2 className="mt-4 font-display text-2xl font-bold leading-tight sm:text-3xl">
              Your revenue pipelines are <span className="text-gradient">fully attested</span>
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              ZeoDay intercepted 1,284 unsafe agent actions this month — PII egress, key
              exposure and pricing misconfigurations — before they reached production.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                { k: "12/12", v: "Agents attested" },
                { k: "98.4%", v: "Auto-remediated" },
                { k: "412ms", v: "Median verdict" },
              ].map((s) => (
                <div
                  key={s.v}
                  className="sheen-hover rounded-2xl border border-border/70 bg-surface-2/40 p-3 transition-colors duration-300 hover:border-primary/45 hover:bg-surface-2/70"
                >
                  <p className="font-display text-lg font-bold tabular-nums">{s.k}</p>
                  <p className="text-[11px] text-muted-foreground">{s.v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-2 xl:col-span-2">
          <ThreatRevenueChart />
        </div>
        <div className="md:col-span-2 xl:col-span-2">
          <LiveSecurityFeed />
        </div>
        <div className="md:col-span-2 xl:col-span-2">
          <ThreatCategoryChart />
        </div>
      </div>

      {/* Floating Chat Icon / Widget in bottom right corner */}
      <ChatInterface />
    </AppShell>
  );
}