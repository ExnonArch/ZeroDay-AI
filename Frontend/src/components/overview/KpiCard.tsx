import { ArrowUpRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  trend,
  caption,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string;
  trend: string;
  caption: string;
  icon: LucideIcon;
  tone?: "primary" | "success" | "threat" | "agent";
}) {
  const toneMap = {
    primary: "text-primary bg-primary/12 border-primary/25",
    success: "text-success bg-success/12 border-success/25",
    threat: "text-destructive bg-destructive/12 border-destructive/25",
    agent: "text-agent bg-agent/12 border-agent/25",
  } as const;

  return (
    <div className="bento-tile tile-edge sheen-hover lift-hover group self-start p-5">
      <div className="pointer-events-none absolute inset-x-0 -top-16 h-32 bg-[image:var(--gradient-hero)] opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl border transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110",
            toneMap[tone],
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>

      <p className="relative mt-4 font-display text-[34px] font-bold leading-none tabular-nums">
        {value}
      </p>
      <div className="relative mt-3 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
          <ArrowUpRight className="size-3" />
          {trend}
        </span>
        <span className="text-[11px] text-muted-foreground">{caption}</span>
      </div>
    </div>
  );
}
