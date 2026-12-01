import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import clsx from "clsx";

const axis = { stroke: "rgba(255,255,255,0.12)", fontSize: 10 };

export function Sparkline({
  data,
  color = "#7C82F5",
  height = 44,
}: {
  data: number[];
  color?: string;
  height?: number;
}) {
  const chart = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chart} margin={{ top: 4, bottom: 4, left: 0, right: 0 }}>
        <defs>
          <linearGradient id={`spark-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.5} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={2}
          fill={`url(#spark-${color.replace("#", "")})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function MomentumChart({
  data,
  height = 140,
}: {
  data: { label: string; value: number }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, bottom: 4, left: -18, right: 8 }}>
        <defs>
          <linearGradient id="momentum-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
        <YAxis tick={axis} tickLine={false} axisLine={false} domain={[0, "dataMax"]} />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#22D3EE"
          strokeWidth={2.5}
          fill="url(#momentum-grad)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function FactorBars({
  factors,
  height = 260,
}: {
  factors: { label: string; score: number }[];
  height?: number;
}) {
  const data = factors.map((f) => ({ label: f.label, score: f.score }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, bottom: 0, left: 8, right: 16 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={axis} tickLine={false} axisLine={false} />
        <YAxis
          type="category"
          dataKey="label"
          tick={{ fontSize: 10, fill: "rgba(255,255,255,0.5)" }}
          tickLine={false}
          axisLine={false}
          width={120}
        />
        <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="score" radius={[0, 4, 4, 0]} fill="url(#factor-grad)" barSize={14}>
          <defs>
            <linearGradient id="factor-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7C82F5" />
              <stop offset="100%" stopColor="#E879F9" />
            </linearGradient>
          </defs>
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function AccuracyChart({
  data,
  height = 220,
}: {
  data: { date: string; predicted: number; actual: number }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, bottom: 4, left: -18, right: 12 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="date" tick={axis} tickLine={false} axisLine={false} minTickGap={20} />
        <YAxis domain={[0, 100]} tick={axis} tickLine={false} axisLine={false} />
        <Tooltip />
        <Line type="monotone" dataKey="predicted" stroke="#7C82F5" strokeWidth={2.5} dot={false} name="Predicted" />
        <Line type="monotone" dataKey="actual" stroke="#E879F9" strokeWidth={2.5} dot={false} name="Actual" />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function CompareBars({
  data,
  height = 200,
}: {
  data: { label: string; value: number; color?: string }[];
  height?: number;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, bottom: 0, left: -18, right: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} interval={0} angle={-15} textAnchor="end" height={50} />
        <YAxis tick={axis} tickLine={false} axisLine={false} />
        <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={26}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.color ?? "#7C82F5"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}



/** A posting-time heatmap: 7 days x N hours, intensity 0-100. */
export function Heatmap({
  days,
  hours,
  values,
  hourLabels,
}: {
  days: string[];
  hours: number[];
  values: number[][]; // [day][hour]
  hourLabels?: string[];
}) {
  const color = (v: number) => {
    if (v <= 0) return "rgba(255,255,255,0.04)";
    const t = v / 100;
    // interpolate brand -> magenta
    const r = Math.round(124 + (232 - 124) * t);
    const g = Math.round(130 + (121 - 130) * t);
    const b = Math.round(245 + (249 - 245) * t);
    return `rgba(${r},${g},${b},${0.18 + t * 0.82})`;
  };

  return (
    <div className="overflow-x-auto scroll-area">
      <div className="min-w-[460px]">
        <div className="flex">
          <div className="w-16 shrink-0" />
          {hours.map((h, i) => (
            <div
              key={h}
              className="flex w-10 shrink-0 flex-col items-center text-[9px] text-white/40"
            >
              <span>{hourLabels?.[i] ?? `${h}`}</span>
            </div>
          ))}
        </div>
        {days.map((d, di) => (
          <div key={d} className="flex items-center">
            <div className="w-16 shrink-0 pr-2 text-right text-[11px] font-medium text-white/55">
              {d}
            </div>
            {hours.map((h, hi) => {
              const v = values[di]?.[hi] ?? 0;
              return (
                <div
                  key={h}
                  className={clsx(
                    "m-0.5 h-7 w-10 rounded-md transition-colors",
                  )}
                  style={{ background: color(v) }}
                  title={`${d} ${hourLabels?.[hi] ?? h} — ${v}`}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
