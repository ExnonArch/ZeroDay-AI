import { useZeoState } from "@/lib/zeoStore";

type Tone = "success" | "warning" | "primary" | "agent" | "threat";

const toneClass: Record<Tone, string> = {
  success: "text-success",
  warning: "text-warning",
  primary: "text-primary",
  agent: "text-agent",
  threat: "text-destructive",
};

export function StatusTicker() {
  const { scans } = useZeoState();
  const last = scans[0];

  const items: { text: string; tone: Tone }[] = [
    { text: "Agent-01: SAFE", tone: "success" },
    { text: "Agent-02: PII REDACTED (12ms)", tone: "warning" },
    { text: "Cloud Run: 99.98% Uptime", tone: "primary" },
    { text: "Gemini 3.5 Flash: Active", tone: "agent" },
    { text: "Gemma 3 pre-filter: 63.4% hit rate", tone: "primary" },
    { text: "Firestore audit sync: SYNCED", tone: "success" },
    ...(last
      ? [
          {
            text: `${last.agentName}: ${last.verdict} · ${last.threatType} (${last.latencyMs}ms)`,
            tone: (last.verdict === "BLOCKED"
              ? "threat"
              : last.verdict === "SANITIZED"
                ? "warning"
                : "success") as Tone,
          },
        ]
      : []),
    { text: `Scans this session: ${scans.length}`, tone: "primary" },
  ];

  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center gap-6 pr-6" aria-hidden={key === "b"}>
      {items.map((it, i) => (
        <span
          key={`${key}-${i}`}
          className="flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] text-muted-foreground"
        >
          <span className={`live-dot text-base leading-none ${toneClass[it.tone]}`}>●</span>
          <span className={toneClass[it.tone]}>{it.text}</span>
          <span className="pl-6 opacity-30">|</span>
        </span>
      ))}
    </div>
  );

  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[image:var(--gradient-primary)] opacity-40" />
      <div className="flex items-center gap-3 px-3 py-1.5">
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-success sm:flex">
          <span className="size-1.5 rounded-full bg-success live-dot" />
          Live telemetry
        </span>
        <div className="relative flex-1 overflow-hidden">
          <div className="ticker-track flex w-max">
            {row("a")}
            {row("b")}
          </div>
        </div>
      </div>
    </footer>
  );
}
