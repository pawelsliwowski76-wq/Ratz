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
