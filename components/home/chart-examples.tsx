"use client";
import { ActivityRings, AreaChart, BarChart, type SeriesConfig } from "@kind-ui/charts";

const axis = {
  tickLine: false,
  axisLine: false,
  tick: { fontSize: 11, fill: "var(--chart-axis)" },
} as const;
function Widget({ title, value, children }: { title: string; value: string; children: React.ReactNode }) {
  return (
    <div className="w-full rounded-2xl border border-border bg-background p-4">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="mt-0.5 text-xl font-medium tracking-[-0.02em]">{value}</p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

const euros = (value: unknown) => `€${Number(value).toLocaleString("en-US")}`;

const spending = [
  { month: "Jan", groceries: 412, eatingOut: 186 },
  { month: "Feb", groceries: 398, eatingOut: 142 },
  { month: "Mar", groceries: 436, eatingOut: 210 },
  { month: "Apr", groceries: 421, eatingOut: 254 },
  { month: "May", groceries: 455, eatingOut: 231 },
  { month: "Jun", groceries: 470, eatingOut: 298 },
];

const spendingConfig = {
  groceries: { label: "Groceries", color: "var(--green)", formatValue: euros },
  eatingOut: { label: "Eating out", color: "var(--amber)", formatValue: euros },
} satisfies SeriesConfig;

export function SpendingChart() {
  return (
    <Widget title="Spent on food, January to June" value="€3,913">
      <AreaChart
        data={spending}
        config={spendingConfig}
        frameProps={{ className: "chart-root" }}
        animate
        accessibilityLayer
        responsive
        style={{ width: "100%", height: 220 }}
        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        aria-label="Monthly spending on groceries and eating out, January to June"
      >
        <AreaChart.Grid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
        <AreaChart.XAxis dataKey="month" {...axis} tickMargin={8} />
        <AreaChart.YAxis {...axis} width={44} tickFormatter={euros} />
        <AreaChart.Series
          dataKey="groceries"
          type="monotone"
          stackId="spend"
          strokeWidth={2}
          fillOpacity={0.2}
        />
        <AreaChart.Series
          dataKey="eatingOut"
          type="monotone"
          stackId="spend"
          strokeWidth={2}
          fillOpacity={0.2}
        />
        <AreaChart.Tooltip />
        <AreaChart.Legend />
      </AreaChart>
    </Widget>
  );
}

const ringsConfig = {
  move: { label: "Move", color: "var(--pink)", formatValue: (value: unknown) => `${value} kcal` },
  exercise: { label: "Exercise", color: "var(--green)", formatValue: (value: unknown) => `${value} min` },
  stand: { label: "Stand", color: "var(--blue)", formatValue: (value: unknown) => `${value} hours` },
} satisfies SeriesConfig;

const rings = [
  { key: "move", value: 420, domain: [0, 500] as const },
  { key: "exercise", value: 24, domain: [0, 30] as const },
  { key: "stand", value: 9, domain: [0, 12] as const },
];

export function ActivityChart() {
  return (
    <Widget title="Today" value="420 of 500 kcal">
      <ActivityRings
        rings={rings}
        config={ringsConfig}
        frameProps={{ className: "chart-root" }}
        animate
        aria-label="Today's activity: move, exercise and stand goals"
      >
        <ActivityRings.Series />
        <ActivityRings.Tooltip />
        <ActivityRings.Legend />
      </ActivityRings>
    </Widget>
  );
}

const requests = [
  { day: "Mon", ok: 18_400, errors: 210 },
  { day: "Tue", ok: 21_900, errors: 180 },
  { day: "Wed", ok: 24_300, errors: 1_420 },
  { day: "Thu", ok: 22_800, errors: 260 },
  { day: "Fri", ok: 26_100, errors: 240 },
  { day: "Sat", ok: 12_700, errors: 90 },
  { day: "Sun", ok: 11_200, errors: 70 },
];

const count = (value: unknown) => Number(value).toLocaleString("en-US");
const requestsConfig = {
  ok: { label: "Succeeded", color: "var(--blue)", formatValue: count },
  errors: { label: "Failed", color: "var(--pink)", formatValue: count },
} satisfies SeriesConfig;

export function RequestsChart() {
  return (
    <Widget title="API requests this week" value="139,870">
      <BarChart
        data={requests}
        config={requestsConfig}
        frameProps={{ className: "chart-root" }}
        animate
        accessibilityLayer
        responsive
        style={{ width: "100%", height: 220 }}
        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
        aria-label="API requests per day this week, succeeded and failed"
      >
        <BarChart.Grid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 5" />
        <BarChart.XAxis dataKey="day" {...axis} tickMargin={8} />
        <BarChart.Series dataKey="ok" stackId="requests" maxBarSize={28} />
        <BarChart.Series dataKey="errors" stackId="requests" radius={[6, 6, 0, 0]} maxBarSize={28} />
        <BarChart.Tooltip cursor={{ fill: "#a4a8be", fillOpacity: 0.09 }} />
        <BarChart.Legend />
      </BarChart>
    </Widget>
  );
}
