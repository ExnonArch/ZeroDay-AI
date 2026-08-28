import { Radio } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { feedTemplates } from "@/mockData";
import { cn } from "@/lib/utils";

interface FeedItem {
  id: number;
  time: string;
  text: string;
  tone: string;
}

const toneClass: Record<string, string> = {
  threat: "text-destructive border-destructive/30 bg-destructive/10",
  success: "text-success border-success/30 bg-success/10",
  warning: "text-warning border-warning/30 bg-warning/10",
  agent: "text-[oklch(0.7_0.16_268)] border-[oklch(0.7_0.16_268/0.3)] bg-[oklch(0.7_0.16_268/0.12)]",
};

function clock(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function LiveSecurityFeed() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const counter = useRef(0);

  useEffect(() => {
    const push = () => {
      const t = feedTemplates[Math.floor(Math.random() * feedTemplates.length)]!;
      setItems((prev) => {
        counter.current += 1;
        return [
          { id: counter.current, time: clock(new Date()), text: t.text, tone: t.tone },
          ...prev,
        ].slice(
          0,
          14,
        );
      });
    };
    for (let i = 0; i < 6; i++) push();
    const id = setInterval(push, 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="bento-tile tile-edge lift-hover flex h-full flex-col p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Radio className="size-4 shrink-0 text-primary" />
          <h2 className="truncate text-base font-semibold">Live Security Feed</h2>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-destructive">
          <span className="size-1.5 rounded-full bg-destructive live-dot" />
          Live
        </span>
      </div>

      <div className="scan-line mt-4 h-[590px] space-y-2 overflow-y-auto pr-1 font-mono text-[11.5px] lg:h-[calc(100%-2.5rem)]">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className={cn(
              "rounded-lg border border-border bg-surface-2/50 p-2.5 transition-all duration-500",
              idx === 0 && "animate-in fade-in slide-in-from-top-2 border-primary/40",
            )}
          >
            <div className="flex items-start gap-2">
              <span className="shrink-0 text-muted-foreground">[{item.time}]</span>
              <span className="min-w-0 leading-relaxed">{item.text}</span>
            </div>
            <span
              className={cn(
                "mt-1.5 inline-block rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider",
                toneClass[item.tone],
              )}
            >
              {item.tone === "threat"
                ? "blocked"
                : item.tone === "success"
                  ? "remediated"
                  : item.tone === "warning"
                    ? "held"
                    : "agent"}
            </span>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-muted-foreground">Establishing secure telemetry stream…</p>
        )}
      </div>
    </div>
  );
}
