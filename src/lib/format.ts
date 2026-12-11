/** Dystans drilla jako tekst, np. "7 m" albo "5–7 m". */
export function formatDistance(min: number, max?: number | null): string {
  const f = (n: number) => n.toLocaleString("pl-PL");
  return max != null && max !== min ? `${f(min)}–${f(max)} m` : `${f(min)} m`;
}

/** Liczba z pola formularza: akceptuje "2,45" i "2.45". Puste → null, błędne → NaN. */
export function parseDecimal(raw: FormDataEntryValue | null): number | null {
  const s = String(raw ?? "").trim().replace(/\s/g, "").replace(",", ".");
  if (s === "") return null;
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

/** Strefa czasowa strzelnicy — "dziś" liczymy po polsku, nie wg UTC kontenera. */
export const APP_TZ = "Europe/Warsaw";

/** Dzisiejsza data w strefie aplikacji jako "RRRR-MM-DD". */
export function todayIso(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TZ }).format(new Date());
}

/** Data treningu (północ UTC danego dnia) → "11.12.2026". */
export function formatDay(d: Date): string {
  return d.toLocaleDateString("pl-PL", { timeZone: "UTC" });
}

/** Czas w ms → "2,45 s". */
export function formatTime(ms: number): string {
  return `${(ms / 1000).toLocaleString("pl-PL", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} s`;
}

/** Tydzień od poniedziałku (ms UTC) → "1.12" i opis "tydzień od 1.12.2026". */
export function formatWeek(weekStartMs: number): { short: string; long: string } {
  const d = new Date(weekStartMs);
  return {
    short: d.toLocaleDateString("pl-PL", { day: "numeric", month: "numeric", timeZone: "UTC" }),
    long: `tydzień od ${d.toLocaleDateString("pl-PL", { timeZone: "UTC" })}`,
  };
}
