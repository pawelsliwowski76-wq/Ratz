/**
 * Progres / regres. Czyste funkcje na liście wyników jednej konfiguracji
 * (użytkownik + drill + platforma + start), bez dostępu do bazy.
 *
 * "Trening" = dzień z co najmniej jednym czystym przebiegiem; jego wartość to najlepszy
 * czysty czas tego dnia. Pojedyncze serie za bardzo skaczą, dlatego porównujemy średnie.
 */

export type RunLike = { trainedOn: Date; mainTimeMs: number; isClean: boolean };

export type Session = { day: number; bestMs: number };

/** Kolejne treningi (rosnąco po dacie) z najlepszym czystym czasem dnia. */
export function cleanSessions(runs: RunLike[]): Session[] {
  const best = new Map<number, number>();
  for (const r of runs) {
    if (!r.isClean) continue;
    const day = r.trainedOn.getTime();
    const cur = best.get(day);
    if (cur === undefined || r.mainTimeMs < cur) best.set(day, r.mainTimeMs);
  }
  return [...best.entries()].sort((a, b) => a[0] - b[0]).map(([day, bestMs]) => ({ day, bestMs }));
}

const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;

export const TREND_WINDOW = 3;
/** Zmiana mniejsza niż tyle procent to "bez zmian". */
const STABLE_PCT = 2;

export type Trend = {
  direction: "faster" | "slower" | "stable";
  /** różnica średnich w ms (ujemna = szybciej) */
  deltaMs: number;
  /** różnica w procentach (ujemna = szybciej) */
  pct: number;
  recentSessions: number;
  previousSessions: number;
};

/**
 * Średnia z ostatnich (do 3) treningów vs średnia z tylu samo wcześniejszych.
 * null, gdy danych jest za mało (potrzeba co najmniej 2 + 2 treningów).
 */
export function computeTrend(sessions: Session[], maxWindow = TREND_WINDOW): Trend | null {
  // Przy mniejszej liczbie treningów dzielimy po równo: 4 → 2 + 2, 5 → 2 + 2, 6+ → 3 + 3.
  const window = Math.min(maxWindow, Math.floor(sessions.length / 2));
  const recent = sessions.slice(-window);
  const previous = sessions.slice(-2 * window, -window);
  if (recent.length < 2 || previous.length < 2) return null;
  const r = mean(recent.map((s) => s.bestMs));
  const p = mean(previous.map((s) => s.bestMs));
  const deltaMs = Math.round(r - p);
  const pct = ((r - p) / p) * 100;
  return {
    direction: Math.abs(pct) < STABLE_PCT ? "stable" : pct < 0 ? "faster" : "slower",
    deltaMs,
    pct,
    recentSessions: recent.length,
    previousSessions: previous.length,
  };
}

/** Średnia krocząca z ostatnich `window` treningów — linia trendu na wykresie. */
export function movingAverage(sessions: Session[], window = TREND_WINDOW): { day: number; avgMs: number }[] {
  return sessions.map((s, i) => ({
    day: s.day,
    avgMs: Math.round(mean(sessions.slice(Math.max(0, i - window + 1), i + 1).map((x) => x.bestMs))),
  }));
}

export type WeekAccuracy = { weekStart: number; runs: number; clean: number; pct: number };

/** Poniedziałek tygodnia (UTC) dla daty treningu. */
export function weekStart(d: Date): number {
  const day = (d.getUTCDay() + 6) % 7; // pon = 0
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day);
}

/** Celność tydzień po tygodniu: % przebiegów ze wszystkimi trafieniami w A. */
export function weeklyAccuracy(runs: RunLike[]): WeekAccuracy[] {
  const weeks = new Map<number, { runs: number; clean: number }>();
  for (const r of runs) {
    const w = weekStart(r.trainedOn);
    const cur = weeks.get(w) ?? { runs: 0, clean: 0 };
    cur.runs++;
    if (r.isClean) cur.clean++;
    weeks.set(w, cur);
  }
  return [...weeks.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([weekStart, v]) => ({ weekStart, ...v, pct: Math.round((v.clean / v.runs) * 100) }));
}
