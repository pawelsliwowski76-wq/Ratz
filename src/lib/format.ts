/** Dystans drilla jako tekst, np. "7 m" albo "5–7 m". */
export function formatDistance(min: number, max?: number | null): string {
  const f = (n: number) => n.toLocaleString("pl-PL");
  return max != null && max !== min ? `${f(min)}–${f(max)} m` : `${f(min)} m`;
}
