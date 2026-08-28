import { createFileRoute } from "@tanstack/react-router";
import {
  Cpu,
  Database,
  Download,
  FileJson,
  Gauge,
  HardDrive,
  Layers,
  ShieldCheck,
  Timer,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { downloadJson, timestampSlug } from "@/lib/download";
import { useZeoState } from "@/lib/zeoStore";

import { GeminiLogo, GoogleCloudLogo } from "@/components/brand/Logos";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/cloud-status")({
  head: () => ({
    meta: [
      { title: "Google Cloud Telemetry & Compliance — ZeoDay-AI" },
      {
        name: "description",
        content:
          "Live Cloud Run service health, Vertex AI + Gemini 3.5 Flash token consumption, Firestore audit sync and SOC2 / ISO 27001 readiness scorecard.",
      },
      { property: "og:title", content: "Google Cloud Telemetry & Compliance — ZeoDay-AI" },
      {
        property: "og:description",
        content:
          "Enterprise infrastructure monitoring for the ZeoDay AI security interceptor running on Google Cloud Run.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CloudStatusPage,
});

const FIRESTORE_EVENTS = [
  { ts: "14:22:04.118", collection: "audit_events", doc: "evt_9fA2xK", op: "CREATE", bytes: "1.4 KB", status: "SYNCED" },
  { ts: "14:22:01.907", collection: "agent_state", doc: "ZD-AGENT-133", op: "UPDATE", bytes: "812 B", status: "SYNCED" },
  { ts: "14:21:58.442", collection: "audit_events", doc: "evt_7cQ1mL", op: "CREATE", bytes: "2.1 KB", status: "SYNCED" },
  { ts: "14:21:55.010", collection: "policy_versions", doc: "pol_v42", op: "CREATE", bytes: "3.8 KB", status: "SYNCED" },
  { ts: "14:21:51.663", collection: "audit_events", doc: "evt_5tR8zP", op: "CREATE", bytes: "1.1 KB", status: "PENDING" },
  { ts: "14:21:47.229", collection: "redaction_map", doc: "map_0x88f", op: "UPDATE", bytes: "640 B", status: "SYNCED" },
  { ts: "14:21:43.884", collection: "audit_events", doc: "evt_2wN4vB", op: "CREATE", bytes: "1.9 KB", status: "SYNCED" },
];

const COMPLIANCE = [
  { control: "SOC2 CC6.1 — Logical access controls", score: 100 },
  { control: "SOC2 CC7.2 — Continuous threat monitoring", score: 98 },
  { control: "ISO 27001 A.8.12 — Data leakage prevention", score: 99 },
  { control: "ISO 27001 A.5.23 — Cloud service security", score: 97 },
  { control: "OWASP LLM Top 10 alignment", score: 96 },
];

function CloudStatusPage() {
  const [exporting, setExporting] = useState(false);
  const { scans } = useZeoState();

  function exportReport(format: "PDF" | "JSON") {
    setExporting(true);
    downloadJson(`zeoday-compliance-audit-${timestampSlug()}.json`, {
      report: "ZeoDay SOC2 & ISO 27001 Compliance Audit",
      format,
      generatedAt: new Date().toISOString(),
      infrastructure: {
        platform: "Google Cloud Run",
        region: "us-central1",
        service: "zeoday-interceptor",
        cpuUtilization: "24%",
        memory: "142MB / 512MB",
        instances: 12,
        avgLatencyMs: 14,
        apiSuccessRate: "99.98%",
      },
      engine: { primary: "Gemini 3.5 Flash", preFilter: "Gemma 3", gateway: "Vertex AI" },
      readinessScore: 98,
      controls: COMPLIANCE,
      firestoreAuditSync: FIRESTORE_EVENTS,
      liveScanEvidence: scans,
    });
    window.setTimeout(() => {
      setExporting(false);
      toast.success(`Compliance audit exported as ${format}`, {
        description: "SOC2 + ISO 27001 evidence bundle downloaded as JSON.",
      });
    }, 400);
  }

  return (
    <AppShell
      title="Google Cloud Telemetry & Compliance"
      subtitle="Cloud Run health, Vertex AI consumption, Firestore audit sync and compliance readiness"
    >
      <div className="space-y-4">
        {/* Cloud Run health */}
        <section data-tour="cloud-telemetry" className="panel lift-hover p-4 sm:p-5">
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <GoogleCloudLogo className="size-4" />
              Cloud Run Service Health — zeoday-interceptor
            </h2>
            <Badge variant="outline" className="border-success/40 bg-success/10 text-success">
              <span className="mr-1.5 size-1.5 rounded-full bg-success live-dot" />
              Healthy · us-central1
            </Badge>
          </header>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard icon={Cpu} label="CPU utilization" value="24%" progress={24} tone="primary" />
            <MetricCard
              icon={HardDrive}
              label="Memory usage"
              value="142MB / 512MB"
              progress={28}
              tone="agent"
            />
            <MetricCard
              icon={Layers}
              label="Container instances"
              value="12"
              hint="auto-scaled"
              progress={60}
              tone="success"
            />
            <MetricCard icon={Timer} label="Avg latency" value="14ms" progress={14} tone="success" />
          </div>
        </section>

        {/* Vertex AI + Gemini */}
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <section className="panel lift-hover p-4 sm:p-5">
            <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <GeminiLogo className="size-4" />
                Vertex AI · Gemini 3.5 Flash consumption
              </h2>
              <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary">
                <Zap className="mr-1 size-3" /> Streaming
              </Badge>
            </header>

            <div className="grid gap-3 sm:grid-cols-3">
              <Counter label="Input tokens (24h)" value="8,412,930" tone="primary" />
              <Counter label="Output tokens (24h)" value="2,109,774" tone="agent" />
              <Counter label="Guardrail calls" value="46,208" tone="success" />
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <RateRow label="API request success rate" value="99.98%" progress={99.98} tone="success" />
              <RateRow label="Gemma 3 pre-filter hit rate" value="63.4%" progress={63.4} tone="primary" />
              <RateRow label="p95 model latency" value="212ms" progress={38} tone="agent" />
              <RateRow label="Quota consumed" value="41% of 20M TPM" progress={41} tone="warning" />
            </div>
          </section>

          {/* Compliance scorecard */}
          <section className="panel lift-hover flex flex-col p-4 sm:p-5">
            <header className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-success" />
                SOC2 &amp; ISO 27001 readiness
              </h2>
              <span className="font-display text-2xl font-bold text-success tabular-nums">98
                <span className="text-sm text-muted-foreground">/100</span>
              </span>
            </header>

            <ul className="space-y-3">
              {COMPLIANCE.map((c) => (
                <li key={c.control}>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="min-w-0 truncate text-muted-foreground">{c.control}</span>
                    <span className="shrink-0 font-semibold tabular-nums">{c.score}</span>
                  </div>
                  <Progress value={c.score} className="mt-1 h-1.5" />
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-col gap-2 pt-4 sm:flex-row">
              <Button className="flex-1" disabled={exporting} onClick={() => exportReport("PDF")}>
                <Download className="mr-1.5 size-4" />
                Export Compliance Audit
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                disabled={exporting}
                onClick={() => exportReport("JSON")}
              >
                <FileJson className="mr-1.5 size-4" />
                Export JSON
              </Button>
            </div>
          </section>
        </div>

        {/* Firestore audit sync */}
        <section className="panel lift-hover p-4 sm:p-5">
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Database className="size-4 text-primary" />
              Firestore Audit Sync Log
            </h2>
            <Badge variant="outline" className="border-border text-muted-foreground">
              <Gauge className="mr-1 size-3" /> 41 writes/min
            </Badge>
          </header>

          <div className="overflow-x-auto rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-2/60 hover:bg-surface-2/60">
                  <TableHead>Time (UTC)</TableHead>
                  <TableHead>Collection</TableHead>
                  <TableHead>Document</TableHead>
                  <TableHead>Operation</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead className="text-right">Sync</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {FIRESTORE_EVENTS.map((e) => (
                  <TableRow key={e.doc + e.ts}>
                    <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                      {e.ts}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-primary">{e.collection}</TableCell>
                    <TableCell className="font-mono text-xs">{e.doc}</TableCell>
                    <TableCell className="text-xs">{e.op}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{e.bytes}</TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-semibold",
                          e.status === "SYNCED"
                            ? "border-success/40 bg-success/10 text-success"
                            : "border-warning/40 bg-warning/10 text-warning",
                        )}
                      >
                        {e.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  hint,
  progress,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  hint?: string;
  progress: number;
  tone: "primary" | "success" | "agent" | "warning";
}) {
  const tones = {
    primary: "text-primary",
    success: "text-success",
    agent: "text-agent",
    warning: "text-warning",
  } as const;
  return (
    <div className="sheen-hover rounded-xl border border-border bg-surface-2/50 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Icon className={cn("size-4", tones[tone])} />
      </div>
      <p className="mt-2 font-display text-xl font-bold tabular-nums">{value}</p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      <Progress value={progress} className="mt-2 h-1.5" />
    </div>
  );
}

function Counter({ label, value, tone }: { label: string; value: string; tone: "primary" | "agent" | "success" }) {
  const tones = { primary: "text-primary", agent: "text-agent", success: "text-success" } as const;
  return (
    <div className="rounded-xl border border-border bg-surface-2/50 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-1 font-display text-2xl font-bold tabular-nums", tones[tone])}>{value}</p>
    </div>
  );
}

function RateRow({
  label,
  value,
  progress,
  tone,
}: {
  label: string;
  value: string;
  progress: number;
  tone: "primary" | "success" | "agent" | "warning";
}) {
  const tones = {
    primary: "text-primary",
    success: "text-success",
    agent: "text-agent",
    warning: "text-warning",
  } as const;
  return (
    <div className="rounded-xl border border-border bg-surface-2/40 p-3">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="truncate text-muted-foreground">{label}</span>
        <span className={cn("shrink-0 font-semibold tabular-nums", tones[tone])}>{value}</span>
      </div>
      <Progress value={progress} className="mt-1.5 h-1.5" />
    </div>
  );
}
