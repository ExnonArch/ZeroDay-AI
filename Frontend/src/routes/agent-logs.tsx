import { createFileRoute } from "@tanstack/react-router";
import {
  Search,
  ScanEye,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  FileDown,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { generateAgentLogs, type AgentLog, type Severity } from "@/mockData";
import { useZeoState, type ScanRecord } from "@/lib/zeoStore";
import { downloadJson, timestampSlug } from "@/lib/download";

export const Route = createFileRoute("/agent-logs")({
  head: () => ({
    meta: [
      { title: "Agent Execution & Audit Logs — ZeoDay-AI" },
      {
        name: "description",
        content:
          "Inspect every intercepted autonomous agent action: threat type, remediation taken, payload diff and AI confidence score.",
      },
      { property: "og:title", content: "Agent Execution & Audit Logs — ZeoDay-AI" },
      {
        property: "og:description",
        content: "Full forensic audit trail of intercepted AI agent actions and remediations.",
      },
    ],
  }),
  component: AgentLogsPage,
});

const severityClass: Record<Severity, string> = {
  Critical: "border-destructive/40 bg-destructive/15 text-destructive",
  High: "border-warning/40 bg-warning/15 text-warning",
  Medium: "border-primary/40 bg-primary/15 text-primary",
  Low: "border-border bg-muted text-muted-foreground",
};

const OWASP_BY_THREAT: Record<string, string> = {
  "Prompt Injection": "Prompt Injection",
  "PII Exposure": "PII Disclosure",
  "Data Exfiltration": "PII Disclosure",
  "API Key Leak": "Unsafe API Call",
  "Unauthorized Webhook": "Unsafe API Call",
  "Revenue Misconfiguration": "System Privilege Escalation",
};

const OWASP_CODE: Record<string, string> = {
  "Prompt Injection": "OWASP LLM01: Prompt Injection",
  "PII Disclosure": "OWASP LLM02: Sensitive Information Disclosure",
  "Unsafe API Call": "OWASP LLM07: Insecure Plugin / API Design",
  "System Privilege Escalation": "OWASP LLM08: Excessive Agency",
};

const OWASP_OPTIONS = [
  "Prompt Injection",
  "PII Disclosure",
  "Unsafe API Call",
  "System Privilege Escalation",
] as const;

function geminiAnalysis(log: AgentLog) {
  const cat = OWASP_BY_THREAT[log.threatType] ?? "Unsafe API Call";
  return `Gemini 3.5 Flash classified this payload as ${log.threatType} (${OWASP_CODE[cat]}) with ${log.confidence}% confidence in ${log.detectionMs}ms.\n\nSignal: the outbound request from ${log.agentId} to ${log.targetService} contained tokens matching the ${cat} detector family. The Gemma 3 pre-filter escalated the request to the Flash reasoning pass, which confirmed intent and applied "${log.actionTaken}".\n\nRecommendation: keep the ${log.severity.toLowerCase()}-severity policy enforced for this route. Overriding will resume the pipeline with the sanitized payload only.`;
}

const statusClass: Record<string, string> = {
  Intercepted: "border-primary/40 bg-primary/10 text-primary",
  "Auto-Remediated": "border-success/40 bg-success/10 text-success",
  Escalated: "border-destructive/40 bg-destructive/10 text-destructive",
};

function AgentLogsPage() {
  const { scans } = useZeoState();
  const baseLogs = useMemo(() => generateAgentLogs(48), []);
  // Live simulator scans are merged straight into the immutable audit trail.
  const logs = useMemo(() => [...scans.map(scanToLog), ...baseLogs], [scans, baseLogs]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [owasp, setOwasp] = useState("all");
  const [selected, setSelected] = useState<AgentLog | null>(null);

  const filtered = useMemo(
    () =>
      logs.filter((l) => {
        const q = query.trim().toLowerCase();
        const matchQ =
          !q ||
          [l.agentId, l.targetService, l.threatType, l.actionTaken, l.id]
            .join(" ")
            .toLowerCase()
            .includes(q);
        return (
          matchQ &&
          (status === "all" || l.status === status) &&
          (severity === "all" || l.severity === severity) &&
          (owasp === "all" || OWASP_BY_THREAT[l.threatType] === owasp)
        );
      }),
    [logs, query, status, severity, owasp],
  );

  return (
    <AppShell
      title="Agent Execution & Audit Logs"
      subtitle="Immutable forensic trail of every intercepted autonomous agent action"
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatTile label="Events (24h)" value={String(logs.length)} icon={ScanEye} />
          <StatTile
            label="Auto-Remediated"
            value={String(logs.filter((l) => l.status === "Auto-Remediated").length)}
            icon={ShieldCheck}
            tone="success"
          />
          <StatTile
            label="Escalated to SecOps"
            value={String(logs.filter((l) => l.status === "Escalated").length)}
            icon={AlertTriangle}
            tone="threat"
          />
          <StatTile
            label="Mean detection"
            value={`${Math.round(logs.reduce((a, l) => a + l.detectionMs, 0) / logs.length)}ms`}
            icon={ArrowUpRight}
          />
        </div>

        <div data-tour="audit-log" className="panel p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search agent ID, service, threat type…"
                className="pl-9"
              />
            </div>
            <div className="flex gap-3">
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="w-full sm:w-[190px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="Intercepted">Intercepted</SelectItem>
                  <SelectItem value="Auto-Remediated">Auto-Remediated</SelectItem>
                  <SelectItem value="Escalated">Escalated</SelectItem>
                </SelectContent>
              </Select>
              <Select value={severity} onValueChange={setSeverity}>
                <SelectTrigger className="w-full sm:w-[160px]">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All severity</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
              <Select value={owasp} onValueChange={setOwasp}>
                <SelectTrigger className="w-full sm:w-[230px]">
                  <SelectValue placeholder="OWASP threat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All OWASP threats</SelectItem>
                  {OWASP_OPTIONS.map((o) => (
                    <SelectItem key={o} value={o}>
                      {o}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                className="shrink-0 border-primary/40 text-primary hover:bg-primary/10"
                onClick={() => {
                  downloadJson(`zeoday-forensic-report-${timestampSlug()}.json`, {
                    report: "ZeoDay Forensic Audit Report",
                    generatedAt: new Date().toISOString(),
                    engine: "Gemini 3.5 Flash + Gemma 3 pre-filter",
                    filters: { query, status, severity, owasp },
                    recordCount: filtered.length,
                    records: filtered.map((l) => ({
                      ...l,
                      owaspCategory: OWASP_CODE[OWASP_BY_THREAT[l.threatType] ?? ""] ?? null,
                    })),
                  });
                  toast.success("Forensic report downloaded", {
                    description: `${filtered.length} sealed audit records written to JSON.`,
                  });
                }}
              >
                <FileDown className="mr-1.5 size-4" />
                Export Forensic Report
              </Button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-surface-2/60 hover:bg-surface-2/60">
                  <TableHead className="whitespace-nowrap">Timestamp</TableHead>
                  <TableHead>Agent ID</TableHead>
                  <TableHead>Target Service</TableHead>
                  <TableHead>Threat Type</TableHead>
                  <TableHead>Action Taken</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Inspect</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((log) => (
                  <TableRow
                    key={log.id}
                    className="cursor-pointer transition-colors hover:bg-accent/40"
                    onClick={() => setSelected(log)}
                  >
                    <TableCell className="whitespace-nowrap font-mono text-xs text-muted-foreground">
                      {log.timestamp}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-medium text-primary">
                      {log.agentId}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{log.targetService}</TableCell>
                    <TableCell className="whitespace-nowrap text-sm">{log.threatType}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{log.actionTaken}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("font-semibold", severityClass[log.severity])}>
                        {log.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("font-medium", statusClass[log.status])}>
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-primary hover:bg-primary/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelected(log);
                        }}
                      >
                        Inspect Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center text-sm text-muted-foreground">
                      No intercepted events match these filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Showing {filtered.length} of {logs.length} sealed audit records.
          </p>
        </div>
      </div>

      <InspectSheet log={selected} onClose={() => setSelected(null)} />
    </AppShell>
  );
}

function StatTile({
  label,
  value,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  tone?: "primary" | "success" | "threat";
}) {
  const tones = {
    primary: "text-primary",
    success: "text-success",
    threat: "text-destructive",
  } as const;
  return (
    <div className="panel sheen-hover flex items-center gap-3 p-4">
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2", tones[tone])}>
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xs text-muted-foreground">{label}</p>
        <p className="font-display text-lg font-bold tabular-nums">{value}</p>
      </div>
    </div>
  );
}

function InspectSheet({ log, onClose }: { log: AgentLog | null; onClose: () => void }) {
  return (
    <Sheet open={!!log} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        {log && (
          <>
            <SheetHeader>
              <SheetTitle className="flex flex-wrap items-center gap-2">
                {log.threatType}
                <Badge variant="outline" className={severityClass[log.severity]}>
                  {log.severity}
                </Badge>
              </SheetTitle>
              <SheetDescription className="font-mono text-xs">
                {log.id} · {log.agentId} → {log.targetService}
              </SheetDescription>
              <div className="px-0 pt-1">
                <Badge
                  variant="outline"
                  className="border-warning/40 bg-warning/10 text-[10px] font-semibold text-warning"
                >
                  {OWASP_CODE[OWASP_BY_THREAT[log.threatType] ?? "Unsafe API Call"]}
                </Badge>
              </div>
            </SheetHeader>

            <div className="space-y-6 px-4 pb-8">
              <div className="grid grid-cols-3 gap-3">
                <MetricBox label="AI Confidence" value={`${log.confidence}%`} tone="primary" />
                <MetricBox label="Detection" value={`${log.detectionMs}ms`} tone="success" />
                <MetricBox label="Status" value={log.status} tone="agent" />
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold">Payload Diff</h3>
                <div className="grid gap-3 lg:grid-cols-2">
                  <CodeBlock title="Raw payload" variant="danger" code={log.rawPayload} />
                  <CodeBlock title="ZeoDay output" variant="safe" code={log.redactedPayload} />
                </div>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="size-4 text-primary" />
                  Gemini 3.5 Risk Analysis
                </h3>
                <p className="whitespace-pre-line rounded-xl border border-primary/25 bg-primary/5 p-3 text-[12px] leading-relaxed text-muted-foreground">
                  {geminiAnalysis(log)}
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold">Execution Trace</h3>
                <ol className="relative space-y-3 border-l border-border pl-5">
                  {log.executionTrace.map((t, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -left-[23px] top-1.5 size-2 rounded-full bg-primary" />
                      <p className="font-mono text-[11px] text-muted-foreground">{t.time}</p>
                      <p className="text-sm">{t.step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  className="flex-1 bg-success text-success-foreground hover:bg-success/90"
                  onClick={() => {
                    toast.success("Pipeline resume approved", {
                      description: `${log.agentId} released on ${log.targetService}.`,
                    });
                    onClose();
                  }}
                >
                  Override & Resume Pipeline
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-destructive/40 text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    toast.error("Escalated to SecOps", {
                      description: `${log.id} routed to the on-call security queue.`,
                    });
                    onClose();
                  }}
                >
                  Escalate to SecOps
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function MetricBox({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "primary" | "success" | "agent";
}) {
  const tones = {
    primary: "text-primary",
    success: "text-success",
    agent: "text-[oklch(0.7_0.16_268)]",
  } as const;
  return (
    <div className="rounded-xl border border-border bg-surface-2/50 p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={cn("mt-0.5 truncate font-display text-base font-bold", tones[tone])}>{value}</p>
    </div>
  );
}

function CodeBlock({
  title,
  code,
  variant,
}: {
  title: string;
  code: string;
  variant: "danger" | "safe";
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border",
        variant === "danger" ? "border-destructive/30" : "border-success/30",
      )}
    >
      <div
        className={cn(
          "px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider",
          variant === "danger"
            ? "bg-destructive/10 text-destructive"
            : "bg-success/10 text-success",
        )}
      >
        {title}
      </div>
      <pre className="overflow-x-auto bg-surface-2/60 p-3 font-mono text-[11px] leading-relaxed">
        {code}
      </pre>
    </div>
  );
}

/** Convert a live guardrail scan into an audit-log row. */
function scanToLog(scan: ScanRecord): AgentLog {
  const failed = scan.steps.filter((st) => !st.passed);
  return {
    id: scan.id,
    timestamp: scan.timestamp,
    agentId: scan.agentId,
    targetService: "simulator.guardrail",
    threatType: scan.threatType === "Policy Compliant" ? "Prompt Injection" : scan.threatType,
    actionTaken:
      scan.verdict === "BLOCKED"
        ? "Request Blocked"
        : scan.verdict === "SANITIZED"
          ? "Payload Redacted & Sent"
          : "Allowed — no violation",
    severity: scan.severity,
    status:
      scan.verdict === "BLOCKED"
        ? "Escalated"
        : scan.verdict === "SANITIZED"
          ? "Auto-Remediated"
          : "Intercepted",
    confidence: scan.confidence,
    detectionMs: scan.latencyMs,
    rawPayload: scan.prompt,
    redactedPayload: scan.sanitized,
    executionTrace: [
      { time: scan.timestamp, step: `Live simulator scan submitted by ${scan.agentName}` },
      { time: scan.timestamp, step: `Gemini 3.5 Flash evaluated ${scan.steps.length} policies` },
      ...failed.map((st) => ({ time: scan.timestamp, step: `Violation: ${st.label} (${st.policy})` })),
      { time: scan.timestamp, step: `Verdict ${scan.verdict} in ${scan.latencyMs}ms` },
    ],
  };
}
