/**
 * Prosty limit nieudanych logowań w pamięci procesu (jeden kontener, zamknięta grupa).
 * 5 błędów w ciągu 15 minut blokuje dany e-mail na resztę okna.
 */
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const failures = new Map<string, number[]>();

function recent(key: string, now = Date.now()): number[] {
  const list = (failures.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length) failures.set(key, list);
  else failures.delete(key);
  return list;
}

export function isLoginBlocked(key: string): boolean {
  return recent(key).length >= MAX_FAILURES;
}

export function recordLoginFailure(key: string): void {
  failures.set(key, [...recent(key), Date.now()]);
}

export function clearLoginFailures(key: string): void {
  failures.delete(key);
}
