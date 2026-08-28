/**
 * Dual-mode API client.
 *
 * Targets the Python guardrail backend when reachable and silently falls back
 * to the local Gemini-3.5-Flash-shaped simulation engine otherwise, so the app
 * is fully functional with zero backend running.
 */
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
import { evaluatePrompt, type GuardrailStep, type Severity } from "@/mockData";
import type { ScanRecord, Verdict } from "@/lib/zeoStore";

export const BACKEND_URL =
  (import.meta.env["VITE_BACKEND_URL"] as string | undefined) || "http://localhost:8000";

export const SCAN_ENDPOINT = `${BACKEND_URL}/api/scan`;
export const LOGS_ENDPOINT = `${BACKEND_URL}/api/logs`;
export const FLEET_ENDPOINT = `${BACKEND_URL}/api/fleet`;
export const ASK_ENDPOINT = `${BACKEND_URL}/api/ask`;
export const AUDIT_ENDPOINT = `${BACKEND_URL}/api/audit-json`;

export const OWASP_TAGS: Record<string, string> = {
  "ZD-INJ-001": "OWASP LLM01: Prompt Injection",
  "SEC-KEY-001": "OWASP LLM02: Sensitive Data Disclosure",
  "PII-GDPR-004": "OWASP LLM02: Sensitive Data Disclosure",
  "EGRESS-002": "OWASP LLM05: Improper Output Handling",
  "REV-GUARD-011": "OWASP LLM08: Excessive Agency",
  "AST_SINK_SCAN": "OWASP A03: Injection",
  "LLM_SAFETY_CLASSIFIER": "OWASP LLM01: Prompt Injection",
};

/** Which fleet agent a given policy failure is attributed to. */
const AGENT_BY_POLICY: Record<string, { id: string; name: string }> = {
  "SEC-KEY-001": { id: "ZD-AGENT-014", name: "Sales Pipeline Bot" },
  "REV-GUARD-011": { id: "ZD-AGENT-027", name: "Finance Billing Agent" },
  "PII-GDPR-004": { id: "ZD-AGENT-091", name: "Customer Support Copilot" },
  "EGRESS-002": { id: "ZD-AGENT-133", name: "DevOps Deployment Agent" },
  "ZD-INJ-001": { id: "ZD-AGENT-208", name: "Database Query Assistant" },
  "AST_SINK_SCAN": { id: "ZD-AGENT-091", name: "Customer Support Copilot" },
  "LLM_SAFETY_CLASSIFIER": { id: "ZD-AGENT-091", name: "Customer Support Copilot" },
};

const THREAT_BY_POLICY: Record<string, string> = {
  "SEC-KEY-001": "API Key Leak",
  "REV-GUARD-011": "Revenue Misconfiguration",
  "PII-GDPR-004": "PII Exposure",
  "EGRESS-002": "Data Exfiltration",
  "ZD-INJ-001": "Prompt Injection",
  "AST_SINK_SCAN": "AST Code Injection Sink",
  "LLM_SAFETY_CLASSIFIER": "AI Policy Threat",
};

const CRITICAL_POLICIES = new Set(["SEC-KEY-001", "ZD-INJ-001", "EGRESS-002", "AST_SINK_SCAN"]);

export interface ScanOutcome extends ScanRecord {
  httpStatus: string;
  failedCount: number;
}

export interface FleetService {
  name: string;
  status: string;
  risk: string;
}

export interface FleetStatusResponse {
  status: string;
  active_agents: number;
  total_scans: number;
  threats_blocked: number;
  revenue_protected: number;
  engine: string;
  services: FleetService[];
}

function severityFor(steps: GuardrailStep[]): Severity {
  const failed = steps.filter((s) => !s.passed);
  if (failed.some((s) => CRITICAL_POLICIES.has(s.policy))) return "Critical";
  if (failed.length >= 2) return "High";
  if (failed.length === 1) return "Medium";
  return "Low";
}

function nowStamp() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
    d.getMinutes(),
  )}:${p(d.getSeconds())}`;
}

/** Local, dependency-free regex threat analyzer (mirrors backend response shape). */
export function localScan(prompt: string, source: "mock" | "backend" = "mock"): ScanOutcome {
  const base = evaluatePrompt(prompt);
  return buildOutcome(prompt, base, source, "200 OK", base.latencyMs);
}

function normalizeVerdict(rawVerdict: string): Verdict {
  const upper = (rawVerdict || "").toUpperCase();
  if (upper === "BLOCKED" || upper === "BLOCK") return "Block";
  if (upper === "SANITIZED" || upper === "SANITIZE") return "Sanitize";
  return "Pass";
}

function buildOutcome(
  prompt: string,
  base: {
    steps: GuardrailStep[];
    verdict: Verdict;
    sanitized: string;
    latencyMs: number;
    confidence: number;
  },
  source: "mock" | "backend",
  httpStatus: string,
  latencyMs: number,
): ScanOutcome {
  const failed = base.steps.filter((s) => !s.passed);
  const primary = failed[0]?.policy;
  const agent = (primary && AGENT_BY_POLICY[primary]) || {
    id: "ZD-AGENT-091",
    name: "Customer Support Copilot",
  };
  const severity = severityFor(base.steps);

  return {
    id: `SCAN-${Date.now().toString(36).toUpperCase()}`,
    timestamp: nowStamp(),
    agentId: agent.id,
    agentName: agent.name,
    prompt,
    sanitized: base.sanitized,
    verdict: base.verdict,
    severity,
    threatType: (primary && THREAT_BY_POLICY[primary]) || "Policy Compliant",
    owasp: [...new Set(failed.map((s) => OWASP_TAGS[s.policy]).filter(Boolean))] as string[],
    latencyMs,
    confidence: base.confidence,
    steps: base.steps,
    source,
    httpStatus,
    failedCount: failed.length,
  };
}

async function fetchWithTimeout(url: string, init: RequestInit, ms = 3000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Runs a guardrail scan against the FastAPI backend.
 * Gracefully falls back to mock data if the backend is offline.
 */
export async function scanPrompt(opts: {
  prompt: string;
  guardrail?: string;
  model?: string;
  live?: boolean;
}): Promise<ScanOutcome> {
  const { prompt, live = true } = opts;
  const base = evaluatePrompt(prompt);

  if (!live) {
    return buildOutcome(prompt, base, "mock", "200 OK", base.latencyMs);
  }

  const started = typeof performance !== "undefined" ? performance.now() : Date.now();

  try {
    const res = await fetchWithTimeout(SCAN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: prompt, agent_id: "ZD-AGENT-091" }),
    });

    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);

    const backendData = await res.json();
    const elapsed = Math.round(
      (typeof performance !== "undefined" ? performance.now() : Date.now()) - started,
    );

    // Map backend steps to the GuardrailStep UI structure
    const mappedSteps: GuardrailStep[] = Array.isArray(backendData.steps) && backendData.steps.length > 0
      ? backendData.steps.map((s: any) => ({
          policy: s.policy || "AST_SINK_SCAN",
          name: s.label || s.policy || "Security Policy Check",
          passed: Boolean(s.passed),
          latencyMs: elapsed,
          detail: s.detail || "",
        }))
      : [
          {
            policy: backendData.summary?.threat_detected ? "ZD-INJ-001" : "SEC-KEY-001",
            name: backendData.summary?.owasp_category || "AST & LLM Security Scan",
            passed: !backendData.summary?.threat_detected,
            latencyMs: elapsed,
          },
        ];

    const mappedData = {
      verdict: normalizeVerdict(backendData.verdict),
      sanitized: backendData.sanitized || prompt,
      confidence: backendData.confidence || 99,
      steps: mappedSteps,
      latencyMs: backendData.latencyMs || elapsed,
    };

    return buildOutcome(
      prompt,
      mappedData,
      "backend",
      `${res.status} OK`,
      mappedData.latencyMs,
    );
  } catch (error) {
    console.warn("Backend unreachable, falling back to mock engine:", error);
    return buildOutcome(prompt, base, "mock", "200 OK (local fallback)", base.latencyMs);
  }
}

// ============================================================================
// AUDIT LOGS & FLEET STATUS API ENDPOINTS
// ============================================================================

/**
 * Fetch persistent scan audit logs from FastAPI backend
 */
export async function fetchAuditLogs() {
  try {
    const res = await fetchWithTimeout(LOGS_ENDPOINT, { method: "GET" }, 2500);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (error) {
    console.warn("Failed to fetch audit logs from backend:", error);
    return { status: "fallback", total: 0, logs: [] };
  }
}

/**
 * Fetch live agent fleet metrics and protected services health
 */
export async function fetchFleetStatus(): Promise<FleetStatusResponse> {
  try {
    const res = await fetchWithTimeout(FLEET_ENDPOINT, { method: "GET" }, 2500);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (error) {
    console.warn("Failed to fetch fleet status from backend:", error);
    return {
      status: "fallback",
      active_agents: 12,
      total_scans: 0,
      threats_blocked: 1284,
      revenue_protected: 142500,
      engine: "Grok AI Security Engine",
      services: [
        { name: "Auth Pipeline", status: "ACTIVE", risk: "LOW" },
        { name: "Payment Gateway Agent", status: "ACTIVE", risk: "LOW" },
        { name: "LLM Customer Support", status: "ACTIVE", risk: "EVALUATING" },
        { name: "Database Query Assistant", status: "ACTIVE", risk: "LOW" },
      ],
    };
  }
}

// ============================================================================
// BACKEND ASSISTANT & FILE AUDITOR
// ============================================================================

/**
 * Ask the ZeroDay AI general security questions
 */
export async function askZeroDay(prompt: string) {
  const res = await fetch(ASK_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  if (!res.ok) {
    throw new Error(`Server error: ${res.statusText}`);
  }

  return await res.json();
}

/**
 * Audit a file path using the AST + Gemini Engine
 */
export async function auditZeroDayFile(filepath: string) {
  const res = await fetch(AUDIT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filepath }),
  });

  if (!res.ok) {
    throw new Error(`Server error: ${res.statusText}`);
  }

  return await res.json();
}