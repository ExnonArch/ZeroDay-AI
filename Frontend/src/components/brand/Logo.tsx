import { cn } from "@/lib/utils";

/**
 * ZeoDay-AI brand mark: a hexagonal shield with a lightning "Z" core.
 * Pure SVG so it inherits theme tokens and stays crisp at any size.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="ZeoDay-AI logo"
      className={cn("size-9", className)}
    >
      <defs>
        <linearGradient id="zd-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.72 0.16 235)" />
          <stop offset="55%" stopColor="oklch(0.62 0.19 265)" />
          <stop offset="100%" stopColor="oklch(0.66 0.2 300)" />
        </linearGradient>
        <linearGradient id="zd-bolt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.99 0.02 230)" />
          <stop offset="100%" stopColor="oklch(0.9 0.06 220)" />
        </linearGradient>
      </defs>

      {/* Outer hex shield */}
      <path
        d="M24 2.5 41.5 11v14.4c0 9.8-7 17.4-17.5 20.1C13.5 42.8 6.5 35.2 6.5 25.4V11L24 2.5Z"
        fill="url(#zd-grad)"
      />
      {/* Inner bevel */}
      <path
        d="M24 6.6 37.7 13v12.4c0 7.9-5.6 14.1-13.7 16.4-8.1-2.3-13.7-8.5-13.7-16.4V13L24 6.6Z"
        fill="oklch(0.16 0.03 255)"
        fillOpacity="0.55"
      />
      {/* Lightning Z */}
      <path
        d="M27.9 12.5 16.2 26.3h6.2L20.1 36l11.8-14.2h-6.3l2.3-9.3Z"
        fill="url(#zd-bolt)"
      />
      {/* Scan arc */}
      <path
        d="M24 4.4 39.6 12v13.4"
        fill="none"
        stroke="oklch(0.95 0.03 230)"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LogoWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-sm font-bold tracking-tight", className)}>
      <span className="bg-[image:var(--gradient-primary)] bg-clip-text text-transparent">
        ZeoDay
      </span>
      <span className="text-foreground">-AI</span>
    </span>
  );
}
