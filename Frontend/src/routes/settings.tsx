import { createFileRoute } from "@tanstack/react-router";
import { Activity, Bell, KeyRound, ShieldCheck, Slack, Ticket, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Revenue Guardrail Config — ZeoDay-AI" },
      {
        name: "description",
        content:
          "Configure auto-remediation policies, alert integrations and rate-limit thresholds for your autonomous AI agents.",
      },
      { property: "og:title", content: "Revenue Guardrail Config — ZeoDay-AI" },
      {
        property: "og:description",
        content: "Tune auto-remediation, alert routing and system health thresholds.",
      },
    ],
  }),
  component: SettingsPage,
});

const GUARDRAILS = [
  {
    id: "keys",
    title: "Block API Leaks Automatically",
    desc: "Mask credential patterns in any outbound agent payload before egress.",
    defaultOn: true,
  },
  {
    id: "pii",
    title: "Redact PII in Sales Outreach",
    desc: "Strip names, card numbers, SSNs and phone numbers from generated messages.",
    defaultOn: true,
  },
  {
    id: "pipeline",
    title: "Pause Vulnerable Pipelines",
    desc: "Halt revenue-affecting pipelines when a critical policy violation is detected.",
    defaultOn: false,
  },
  {
    id: "egress",
    title: "Enforce Egress Allowlist",
    desc: "Deny any agent network call to a destination outside the approved allowlist.",
    defaultOn: true,
  },
];

const INTEGRATIONS = [
  { id: "slack", label: "Slack", icon: Slack, placeholder: "https://hooks.slack.com/services/T0…" },
  {
    id: "discord",
    label: "Discord",
    icon: MessageSquare,
    placeholder: "https://discord.com/api/webhooks/…",
  },
  { id: "jira", label: "Jira", icon: Ticket, placeholder: "https://acme.atlassian.net/rest/api/…" },
];

function SettingsPage() {
  const [toggles, setToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(GUARDRAILS.map((g) => [g.id, g.defaultOn])),
  );
  const [hooks, setHooks] = useState<Record<string, string>>({
    slack: "https://hooks.slack.com/services/T04XZ/B07QA/zeroday-alerts",
    discord: "",
    jira: "",
  });
  const [sending, setSending] = useState<string | null>(null);

  const sendTest = (id: string, label: string) => {
    setSending(id);
    window.setTimeout(() => {
      setSending(null);
      if (!hooks[id]?.trim()) {
        toast.error(`${label} webhook missing`, {
          description: "Add a webhook URL before sending a test notification.",
        });
        return;
      }
      toast.success(`Test alert delivered to ${label}`, {
        description: "ZeoDay: simulated critical alert — API key leak blocked (ZD-AGENT-014).",
      });
    }, 700);
  };

  return (
    <AppShell
      title="Settings & Revenue Guardrail Config"
      subtitle="Policies apply instantly to all 12 autonomous agents"
    >
      <Tabs defaultValue="guardrails" className="space-y-4" data-tour="guardrail-config">
        <TabsList className="bg-surface-2/60">
          <TabsTrigger value="guardrails">Auto-Remediation</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="health">System Health</TabsTrigger>
        </TabsList>

        <TabsContent value="guardrails" className="space-y-4">
          <div className="panel tile-edge lift-hover p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" />
              <h2 className="text-base font-semibold">Auto-Remediation Policies</h2>
            </div>
            <div className="mt-4 divide-y divide-border">
              {GUARDRAILS.map((g) => (
                <div
                  key={g.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4"
                >
                  <div className="min-w-0">
                    <Label htmlFor={g.id} className="text-sm font-medium">
                      {g.title}
                    </Label>
                    <p className="mt-0.5 text-xs text-muted-foreground">{g.desc}</p>
                  </div>
                  <Switch
                    id={g.id}
                    checked={toggles[g.id] ?? false}
                    onCheckedChange={(v) => {
                      setToggles((t) => ({ ...t, [g.id]: v }));
                      toast(v ? "Guardrail enabled" : "Guardrail disabled", {
                        description: `${g.title} · propagated to 12 agents`,
                      });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <div className="panel tile-edge lift-hover p-5">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-primary" />
              <h2 className="text-base font-semibold">Alert Routing (Simulated)</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Webhooks are simulated locally — nothing leaves your browser.
            </p>
            <div className="mt-4 space-y-4">
              {INTEGRATIONS.map((i) => (
                <div key={i.id} className="rounded-xl border border-border bg-surface-2/40 p-4">
                  <div className="flex items-center gap-2">
                    <i.icon className="size-4 text-primary" />
                    <p className="text-sm font-semibold">{i.label}</p>
                  </div>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <Input
                      value={hooks[i.id] ?? ""}
                      onChange={(e) => setHooks((h) => ({ ...h, [i.id]: e.target.value }))}
                      placeholder={i.placeholder}
                      className="min-w-0 flex-1 font-mono text-xs"
                    />
                    <Button
                      variant="outline"
                      className="shrink-0 border-primary/40 text-primary hover:bg-primary/10"
                      disabled={sending === i.id}
                      onClick={() => sendTest(i.id, i.label)}
                    >
                      {sending === i.id ? "Sending…" : "Send Test Notification"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="health" className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel tile-edge lift-hover p-5">
              <div className="flex items-center gap-2">
                <Activity className="size-4 text-primary" />
                <h2 className="text-base font-semibold">System Health</h2>
              </div>
              <div className="mt-4 space-y-4">
                <Meter label="Inspection engine uptime" value={99.98} display="99.98%" tone="success" />
                <Meter label="Policy sync across agents" value={100} display="12/12 agents" tone="success" />
                <Meter label="Ledger write latency" value={22} display="22ms p95" tone="primary" />
                <Meter label="Model drift" value={4} display="0.4% (nominal)" tone="primary" />
              </div>
            </div>

            <div className="panel tile-edge lift-hover p-5">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-primary" />
                <h2 className="text-base font-semibold">API Rate Limits</h2>
              </div>
              <div className="mt-4 space-y-4">
                <Meter label="Inspection API (per min)" value={62} display="6,200 / 10,000" tone="primary" />
                <Meter label="Ledger writes (per min)" value={41} display="4,100 / 10,000" tone="success" />
                <Meter label="Webhook fan-out (per min)" value={88} display="880 / 1,000" tone="warning" />
                <Meter label="Simulator runs (per hour)" value={17} display="34 / 200" tone="success" />
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

function Meter({
  label,
  value,
  display,
  tone,
}: {
  label: string;
  value: number;
  display: string;
  tone: "success" | "primary" | "warning";
}) {
  const bar = {
    success: "bg-success",
    primary: "bg-primary",
    warning: "bg-warning",
  } as const;
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono font-medium tabular-nums">{display}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2">
        <div
          className={cn("h-full rounded-full transition-all duration-700", bar[tone])}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  );
}
