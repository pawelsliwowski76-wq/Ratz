"use client";

import {
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ProgressPoint = {
  /** oś X: dzień treningu (ms) + kolejność w dniu, żeby punkty z jednego dnia się nie nakładały */
  x: number;
  seconds: number;
  clean: boolean;
  day: string;
  hits: string;
};

// Kolory z motywu: akcent = czyste przebiegi (to, o co chodzi), szarość = reszta (tło).
const ACCENT = "#ffb000";
const MUTED = "#8a8a8a";
const SURFACE = "#141414";
const GRID = "#2a2a2a";
const TEXT_MUTED = "#b5b5b5";
const TREND = "#f2f2f2";

export type TrendPoint = { x: number; seconds: number; day: string };

const fmtS = (s: number) => s.toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDay = (ms: number) =>
  new Date(ms).toLocaleDateString("pl-PL", { day: "numeric", month: "numeric", timeZone: "UTC" });

function TooltipBox({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: ProgressPoint | TrendPoint }[];
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  if (!("clean" in p)) {
    return (
      <div className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-base shadow-lg">
        <p className="text-muted">{p.day}</p>
        <p className="text-lg font-semibold">{fmtS(p.seconds)} s</p>
        <p className="text-muted">średnia z ostatnich treningów</p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-line bg-surface-2 px-3 py-2 text-base shadow-lg">
      <p className="text-muted">{p.day}</p>
      <p className="text-lg font-semibold">{fmtS(p.seconds)} s</p>
      <p className={p.clean ? "text-ok" : "text-muted"}>
        A: {p.hits} {p.clean ? "· czysty" : ""}
      </p>
    </div>
  );
}

export function ProgressChart({
  points,
  trend,
  bestSeconds,
}: {
  points: ProgressPoint[];
  /** średnia krocząca z najlepszych czystych czasów kolejnych treningów */
  trend: TrendPoint[];
  bestSeconds: number | null;
}) {
  const clean = points.filter((p) => p.clean);
  const other = points.filter((p) => !p.clean);
  return (
    <figure>
      <div className="h-64 w-full" role="img" aria-label="Wykres czasów w kolejnych przebiegach; niżej znaczy szybciej">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart margin={{ top: 12, right: 12, bottom: 4, left: -8 }}>
            <CartesianGrid stroke={GRID} strokeWidth={1} vertical={false} />
            <XAxis
              dataKey="x"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              tickFormatter={fmtDay}
              stroke={GRID}
              tick={{ fill: TEXT_MUTED, fontSize: 13 }}
              tickLine={false}
              minTickGap={24}
            />
            <YAxis
              dataKey="seconds"
              type="number"
              domain={[0, "auto"]}
              tickFormatter={(v: number) => fmtS(v)}
              stroke={GRID}
              tick={{ fill: TEXT_MUTED, fontSize: 13 }}
              tickLine={false}
              axisLine={false}
              width={52}
            />
            <Tooltip content={<TooltipBox />} cursor={{ stroke: TEXT_MUTED, strokeWidth: 1 }} />
            {bestSeconds != null && (
              <ReferenceLine
                y={bestSeconds}
                stroke={TEXT_MUTED}
                strokeWidth={1.5}
                strokeDasharray="6 4"
                label={{ value: `Rekord ${fmtS(bestSeconds)} s`, position: "insideTopRight", fill: TEXT_MUTED, fontSize: 13 }}
              />
            )}
            {/* Nieczyste: puste kółka (kształt + kolor, nie sam kolor) */}
            <Scatter
              data={other}
              dataKey="seconds"
              fill={SURFACE}
              stroke={MUTED}
              strokeWidth={2}
              shape="circle"
              isAnimationActive={false}
            />
            {/* Czyste: pełne kropki w akcencie z obwódką w kolorze tła */}
            <Scatter
              data={clean}
              dataKey="seconds"
              fill={ACCENT}
              stroke={SURFACE}
              strokeWidth={2}
              shape="circle"
              isAnimationActive={false}
            />
            {/* Trend: średnia krocząca, linia 2 px */}
            {trend.length >= 2 && (
              <Line
                data={trend}
                dataKey="seconds"
                type="monotone"
                stroke={TREND}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                dot={false}
                activeDot={{ r: 5, fill: TREND, stroke: SURFACE, strokeWidth: 2 }}
                isAnimationActive={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        <span className="flex items-center gap-2">
          <svg width="12" height="12" aria-hidden><circle cx="6" cy="6" r="5" fill={ACCENT} /></svg>
          Czyste przebiegi
        </span>
        {trend.length >= 2 && (
          <span className="flex items-center gap-2">
            <svg width="22" height="12" aria-hidden><line x1="1" y1="6" x2="21" y2="6" stroke={TREND} strokeWidth="2" strokeLinecap="round" /></svg>
            Trend (średnia z 3 treningów)
          </span>
        )}
        {other.length > 0 && (
          <span className="flex items-center gap-2">
            <svg width="12" height="12" aria-hidden><circle cx="6" cy="6" r="4" fill={SURFACE} stroke={MUTED} strokeWidth="2" /></svg>
            Nie wszystkie w A
          </span>
        )}
        <span>Niżej = szybciej</span>
      </figcaption>
    </figure>
  );
}
