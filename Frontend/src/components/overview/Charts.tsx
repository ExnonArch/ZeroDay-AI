import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { threatCategoryData, trendData } from "@/mockData";

const axis = {
  stroke: "var(--muted-foreground)",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
};

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: "10px",
  fontSize: "12px",
  color: "var(--popover-foreground)",
};

export function ThreatRevenueChart() {
  return (
    <div className="bento-tile tile-edge lift-hover p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold">Threat Mitigation vs. Revenue Saved</h2>
          <p className="text-xs text-muted-foreground">Rolling 30-day window · ZeoDay engine</p>
        </div>
        <div className="flex shrink-0 gap-3 text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" />
            Threats
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-success" />
            Revenue
          </span>
        </div>
      </div>
      <div className="mt-5 h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData} margin={{ top: 5, right: 6, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="gThreat" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.55} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.45} />
                <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="day" {...axis} interval={4} />
            <YAxis yAxisId="l" {...axis} />
            <YAxis yAxisId="r" orientation="right" {...axis} width={54} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "var(--primary)" }} />
            <Area
              yAxisId="l"
              type="monotone"
              dataKey="threatsMitigated"
              name="Threats mitigated"
              stroke="var(--chart-1)"
              strokeWidth={2}
              fill="url(#gThreat)"
            />
            <Area
              yAxisId="r"
              type="monotone"
              dataKey="revenueSaved"
              name="Revenue saved ($)"
              stroke="var(--chart-2)"
              strokeWidth={2}
              fill="url(#gRev)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const BAR_COLORS = ["var(--chart-1)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-2)"];

export function ThreatCategoryChart() {
  return (
    <div className="bento-tile tile-edge lift-hover p-5">
      <h2 className="text-base font-semibold">Threat Categories</h2>
      <p className="text-xs text-muted-foreground">Intercepted events by classification</p>
      <div className="mt-5 h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={threatCategoryData} margin={{ top: 5, right: 6, left: -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="category" {...axis} interval={0} tick={{ fontSize: 9.5 }} />
            <YAxis {...axis} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--accent)", opacity: 0.35 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="count" name="Detected" radius={[6, 6, 0, 0]}>
              {threatCategoryData.map((_, i) => (
                <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
