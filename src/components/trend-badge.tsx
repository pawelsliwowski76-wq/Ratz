import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Trend } from "@/lib/trends";

const fmt = (ms: number) =>
  (Math.abs(ms) / 1000).toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Progres / regres: ikona + słowo + liczby (nie sam kolor). */
export function TrendBadge({ trend, long = false }: { trend: Trend | null; long?: boolean }) {
  if (!trend) {
    return long ? (
      <p className="text-sm text-muted">Trend: za mało treningów (potrzeba co najmniej 4 dni z czystym przebiegiem).</p>
    ) : null;
  }
  const pct = Math.abs(trend.pct).toLocaleString("pl-PL", { maximumFractionDigits: 0 });
  const { Icon, cls, word } = {
    faster: { Icon: ArrowDownRight, cls: "text-ok", word: "Szybciej" },
    slower: { Icon: ArrowUpRight, cls: "text-danger", word: "Wolniej" },
    stable: { Icon: ArrowRight, cls: "text-muted", word: "Bez zmian" },
  }[trend.direction];
  return (
    <span className={`inline-flex items-center gap-1 ${cls}`}>
      <Icon className="size-5 shrink-0" aria-hidden />
      <span>
        {word}
        {trend.direction !== "stable" && ` o ${fmt(trend.deltaMs)} s (${pct}%)`}
        {long && (
          <span className="text-muted">
            {" "}— średnia z {trend.recentSessions} ostatnich treningów vs {trend.previousSessions} wcześniejszych
          </span>
        )}
      </span>
    </span>
  );
}
