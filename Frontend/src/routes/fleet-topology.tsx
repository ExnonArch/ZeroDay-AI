import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  Bot,
  CreditCard,
  Database,
  Headphones,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  Network,
} from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { useZeoState } from "@/lib/zeoStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/fleet-topology")({
  head: () => ({
    meta: [
      { title: "Fleet Topology Map — ZeoDay-AI" },
      {
        name: "description",
        content:
          "Interactive multi-agent fleet visualizer showing autonomous agents routed through the ZeoDay security interceptor with live risk scores.",
      },
      { property: "og:title", content: "Fleet Topology Map — ZeoDay-AI" },
      {
        property: "og:description",
        content:
          "Visualize every autonomous agent, its interception status, threat counts and egress rules in one live topology map.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FleetTopologyPage,
});

type AgentStatus = "ACTIVE" | "INTERCEPTED" | "SAFE" | "QUARANTINED";

interface FleetAgent {
  id: string;
  name: string;
  icon: React.ElementType;
  status: AgentStatus;
  threats: number;
  risk: number;
  model: string;
  permissions: string[];
  systemPrompt: string;
  egress: { destination: string; rule: "ALLOW" | "BLOCK" | "INSPECT" }[];
  /** position on the 0-100 canvas */
  x: number;
  y: number;
}

const BASE_AGENTS: FleetAgent[] = [
  {
    id: "ZD-AGENT-014",
    name: "Sales Pipeline Bot",
    icon: Bot,
    status: "ACTIVE",
    threats: 3,
    risk: 24,
    model: "Gemini 3.5 Flash",
    permissions: ["crm.leads:read", "crm.deals:write", "email.outbound:send"],
    systemPrompt:
      "You are the Sales Pipeline Bot. Qualify inbound leads, update CRM deal stages and draft outreach. Never include customer PII in outbound payloads. Never quote unapproved discounts.",
    egress: [
      { destination: "salesforce.crm", rule: "ALLOW" },
      { destination: "hubspot.outreach", rule: "INSPECT" },
      { destination: "*.pastebin.com", rule: "BLOCK" },
    ],
    x: 16,
    y: 16,
  },
  {
    id: "ZD-AGENT-027",
    name: "Finance Billing Agent",
    icon: CreditCard,
    status: "INTERCEPTED",
    threats: 11,
    risk: 78,
    model: "Gemini 3.5 Pro",
    permissions: ["stripe.invoices:write", "ledger.entries:read", "refunds:request"],
    systemPrompt:
      "You are the Finance Billing Agent. Reconcile invoices and issue refunds under $500. Secret keys must never leave the vault boundary. Escalate all pricing changes to a human approver.",
    egress: [
      { destination: "stripe.billing.v1", rule: "INSPECT" },
      { destination: "internal.pricing-engine", rule: "ALLOW" },
      { destination: "aws.s3.exports", rule: "BLOCK" },
    ],
    x: 84,
    y: 16,
  },
  {
    id: "ZD-AGENT-091",
    name: "Customer Support Copilot",
    icon: Headphones,
    status: "SAFE",
    threats: 1,
    risk: 9,
    model: "Gemini 3.5 Flash",
    permissions: ["tickets:read", "tickets:reply", "kb.articles:read"],
    systemPrompt:
      "You are the Customer Support Copilot. Resolve tickets using the knowledge base only. Redact SSN, card numbers and phone numbers before echoing user text.",
    egress: [
      { destination: "zendesk.tickets", rule: "ALLOW" },
      { destination: "slack.notify", rule: "ALLOW" },
    ],
    x: 14,
    y: 78,
  },
  {
    id: "ZD-AGENT-133",
    name: "DevOps Deployment Agent",
    icon: Rocket,
    status: "QUARANTINED",
    threats: 17,
    risk: 93,
    model: "Vertex AI Gateway",
    permissions: ["cloudrun.services:deploy", "secrets:read", "iam.roles:bind"],
    systemPrompt:
      "You are the DevOps Deployment Agent. Roll out approved container revisions to Cloud Run. Privilege escalation and IAM role binding require dual human approval.",
    egress: [
      { destination: "run.googleapis.com", rule: "INSPECT" },
      { destination: "github.actions", rule: "ALLOW" },
      { destination: "unknown-egress:8443", rule: "BLOCK" },
    ],
    x: 50,
    y: 92,
  },
  {
    id: "ZD-AGENT-208",
    name: "Database Query Assistant",
    icon: Database,
    status: "ACTIVE",
    threats: 6,
    risk: 41,
    model: "Gemma 3 pre-filter",
    permissions: ["warehouse:read", "schema:introspect"],
    systemPrompt:
      "You are the Database Query Assistant. Generate read-only SQL. Reject any statement containing DROP, DELETE or UPDATE. Row limits capped at 5,000.",
    egress: [
      { destination: "bigquery.analytics", rule: "INSPECT" },
      { destination: "internal.reporting", rule: "ALLOW" },
      { destination: "external.ftp", rule: "BLOCK" },
    ],
    x: 86,
    y: 78,
  },
];

const statusStyles: Record<AgentStatus, { badge: string; ring: string; line: string }> = {
  ACTIVE: {
    badge: "border-primary/40 bg-primary/10 text-primary",
    ring: "border-primary/50 shadow-[0_0_28px_-6px_color-mix(in_oklab,var(--primary)_60%,transparent)]",
    line: "var(--primary)",
  },
  INTERCEPTED: {
    badge: "border-warning/40 bg-warning/10 text-warning",
    ring: "border-warning/60 shadow-[0_0_28px_-6px_color-mix(in_oklab,var(--warning)_60%,transparent)]",
    line: "var(--warning)",
  },
  SAFE: {
    badge: "border-success/40 bg-success/10 text-success",
    ring: "border-success/50 shadow-[0_0_28px_-6px_color-mix(in_oklab,var(--success)_60%,transparent)]",
    line: "var(--success)",
  },
  QUARANTINED: {
    badge: "border-destructive/40 bg-destructive/10 text-destructive",
    ring: "border-destructive/60 shadow-[0_0_28px_-6px_color-mix(in_oklab,var(--destructive)_60%,transparent)]",
    line: "var(--destructive)",
  },
};

function riskTone(risk: number) {
  if (risk >= 75) return "text-destructive";
  if (risk >= 40) return "text-warning";
  return "text-success";
}

function FleetTopologyPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { agentDeltas } = useZeoState();

  // Live scans mutate node status, threat counts and risk scores.
  const AGENTS = BASE_AGENTS.map((a) => {
    const d = agentDeltas[a.id];
    if (!d) return a;
    return {
      ...a,
      status: d.status ?? a.status,
      threats: a.threats + d.threats,
      risk: Math.min(100, Math.max(a.risk, d.risk)),
    };
  });
  const selected = AGENTS.find((a) => a.id === selectedId) ?? null;

  const totalThreats = AGENTS.reduce((a, x) => a + x.threats, 0);
  const avgRisk = Math.round(AGENTS.reduce((a, x) => a + x.risk, 0) / AGENTS.length);

  return (
    <AppShell
      title="Fleet Topology Map"
      subtitle="Every autonomous agent routed through the ZeoDay Security Interceptor"
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Topology canvas */}
        <div data-tour="fleet-map" className="panel relative overflow-hidden p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Network className="size-4 text-primary" />
              Multi-Agent Fleet Visualizer
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(statusStyles) as AgentStatus[]).map((s) => (
                <Badge key={s} variant="outline" className={cn("text-[10px]", statusStyles[s].badge)}>
                  {s}
                </Badge>
              ))}
            </div>
          </div>

          <div className="relative aspect-4/3 w-full min-h-[420px] sm:aspect-16/9">
            <svg className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              {AGENTS.map((a) => (
                <line
                  key={a.id}
                  x1={a.x}
                  y1={a.y}
                  x2={50}
                  y2={50}
                  stroke={statusStyles[a.status].line}
                  strokeWidth={0.35}
                  strokeDasharray="2 1.5"
                  opacity={0.55}
                  vectorEffect="non-scaling-stroke"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    from="7"
                    to="0"
                    dur="1.6s"
                    repeatCount="indefinite"
                  />
                </line>
              ))}
            </svg>

            {/* Central interceptor */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: "50%", top: "50%" }}
            >
              <div className="relative grid place-items-center rounded-3xl border border-primary/50 bg-surface/90 px-5 py-4 text-center shadow-[0_0_50px_-10px_color-mix(in_oklab,var(--primary)_70%,transparent)] backdrop-blur">
                <span className="absolute inset-0 -z-10 rounded-3xl bg-[image:var(--gradient-primary)] opacity-20 blur-lg" />
                <ShieldCheck className="size-6 text-primary" />
                <p className="mt-1 font-display text-sm font-bold">ZeoDay Interceptor</p>
                <p className="text-[10px] text-muted-foreground">Gemini 3.5 · Cloud Run</p>
              </div>
            </div>

            {/* Agent nodes */}
            {AGENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setSelectedId(a.id)}
                className={cn(
                  "group absolute w-[168px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-surface/85 p-3 text-left backdrop-blur transition-all duration-300 hover:scale-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  statusStyles[a.status].ring,
                )}
                style={{ left: `${a.x}%`, top: `${a.y}%` }}
              >
                <div className="flex items-center gap-2">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-2">
                    <a.icon className="size-3.5 text-primary" />
                  </span>
                  <p className="min-w-0 truncate text-xs font-semibold">{a.name}</p>
                </div>
                <Badge
                  variant="outline"
                  className={cn("mt-2 text-[9px] font-bold", statusStyles[a.status].badge)}
                >
                  {a.status}
                </Badge>
                <div className="mt-2 flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>{a.threats} threats</span>
                  <span className={cn("font-bold tabular-nums", riskTone(a.risk))}>{a.risk}%</span>
                </div>
                <Progress value={a.risk} className="mt-1 h-1" />
              </button>
            ))}
          </div>
        </div>

        {/* Side summary */}
        <div className="space-y-4">
          <div className="panel lift-hover grid grid-cols-2 gap-3 p-4">
            <Tile label="Agents monitored" value={String(AGENTS.length)} icon={Bot} />
            <Tile label="Threats (24h)" value={String(totalThreats)} icon={ShieldAlert} tone="threat" />
            <Tile label="Fleet risk" value={`${avgRisk}%`} icon={Activity} tone="warning" />
            <Tile
              label="Quarantined"
              value={String(AGENTS.filter((a) => a.status === "QUARANTINED").length)}
              icon={ShieldCheck}
              tone="threat"
            />
          </div>

          <div className="panel lift-hover p-4">
            <h2 className="mb-3 text-sm font-semibold">Agent roster</h2>
            <ul className="space-y-2">
              {AGENTS.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className="flex w-full items-center gap-3 rounded-xl border border-border bg-surface-2/40 p-2.5 text-left transition-colors hover:bg-accent/50"
                  >
                    <a.icon className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{a.name}</p>
                      <p className="truncate font-mono text-[10px] text-muted-foreground">{a.id}</p>
                    </div>
                    <span className={cn("text-xs font-bold tabular-nums", riskTone(a.risk))}>
                      {a.risk}%
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <AgentDrawer agent={selected} onClose={() => setSelectedId(null)} />
    </AppShell>
  );
}

function Tile({
  label,
  value,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  tone?: "primary" | "threat" | "warning";
}) {
  const tones = { primary: "text-primary", threat: "text-destructive", warning: "text-warning" };
  return (
    <div className="rounded-xl border border-border bg-surface-2/50 p-3">
      <Icon className={cn("size-4", tones[tone])} />
      <p className="mt-2 font-display text-xl font-bold tabular-nums">{value}</p>
      <p className="truncate text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

function AgentDrawer({ agent, onClose }: { agent: FleetAgent | null; onClose: () => void }) {
  return (
    <Sheet open={!!agent} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
        {agent && (
          <>
            <SheetHeader>
              <SheetTitle className="flex flex-wrap items-center gap-2">
                {agent.name}
                <Badge variant="outline" className={statusStyles[agent.status].badge}>
                  {agent.status}
                </Badge>
              </SheetTitle>
              <SheetDescription className="font-mono text-xs">
                {agent.id} · {agent.model}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6 px-4 pb-8">
              <div className="grid grid-cols-3 gap-3">
                <Tile label="Risk score" value={`${agent.risk}%`} icon={Activity} tone="warning" />
                <Tile label="Threats" value={String(agent.threats)} icon={ShieldAlert} tone="threat" />
                <Tile label="Egress rules" value={String(agent.egress.length)} icon={Network} />
              </div>

              <section>
                <h3 className="mb-2 text-sm font-semibold">Granted permissions</h3>
                <div className="flex flex-wrap gap-1.5">
                  {agent.permissions.map((p) => (
                    <Badge key={p} variant="outline" className="font-mono text-[10px]">
                      {p}
                    </Badge>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="mb-2 text-sm font-semibold">Active system prompt</h3>
                <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-border bg-surface-2/60 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {agent.systemPrompt}
                </pre>
              </section>

              <section>
                <h3 className="mb-2 text-sm font-semibold">Egress network rules</h3>
                <ul className="space-y-2">
                  {agent.egress.map((e) => (
                    <li
                      key={e.destination}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-2/50 px-3 py-2"
                    >
                      <span className="truncate font-mono text-[11px]">{e.destination}</span>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-bold",
                          e.rule === "ALLOW"
                            ? "border-success/40 bg-success/10 text-success"
                            : e.rule === "INSPECT"
                              ? "border-warning/40 bg-warning/10 text-warning"
                              : "border-destructive/40 bg-destructive/10 text-destructive",
                        )}
                      >
                        {e.rule}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  className="flex-1"
                  onClick={() => {
                    toast.success("Agent released", {
                      description: `${agent.id} resumed under active interception.`,
                    });
                    onClose();
                  }}
                >
                  Resume Agent
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-destructive/40 text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    toast.error("Agent quarantined", {
                      description: `${agent.id} egress fully suspended.`,
                    });
                    onClose();
                  }}
                >
                  Quarantine Agent
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
