"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type AccuracyWeek = { x: string; pct: number; clean: number; runs: number; label: string };

const ACCENT = "#ffb000";
const GRID = "#2a2a2a";
const TEXT_MUTED = "#b5b5b5";

function TooltipBox({ active, payload }: { active?: boolean; payload?: { payload: AccuracyWeek }[] }) {
  if (!active || !payload?.length) return null;
  const w = payload[0].payload;
  return (
    <div className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-base shadow-lg">
      <p className="text-muted">{w.label}</p>
      <p className="text-lg font-semibold">{w.pct}% czystych</p>
      <p className="text-muted">{w.clean} z {w.runs} przebiegów</p>
    </div>
  );
}

/** Celność tydzień po tygodniu (% czystych przebiegów) — jedna seria, bez legendy. */
export function AccuracyChart({ weeks }: { weeks: AccuracyWeek[] }) {
  return (
    <div className="h-44 w-full" role="img" aria-label="Procent czystych przebiegów w kolejnych tygodniach">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={weeks} margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
          <CartesianGrid stroke={GRID} strokeWidth={1} vertical={false} />
          <XAxis dataKey="x" stroke={GRID} tick={{ fill: TEXT_MUTED, fontSize: 13 }} tickLine={false} minTickGap={8} />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 50, 100]}
            tickFormatter={(v: number) => `${v}%`}
            stroke={GRID}
            tick={{ fill: TEXT_MUTED, fontSize: 13 }}
            tickLine={false}
            axisLine={false}
            width={52}
          />
          <Tooltip content={<TooltipBox />} cursor={{ fill: "#ffffff10" }} />
          <Bar dataKey="pct" fill={ACCENT} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
