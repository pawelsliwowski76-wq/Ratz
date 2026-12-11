import Link from "next/link";
import { ChevronRight, Trophy } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { formatTime } from "@/lib/format";
import { HOLSTER_LABELS, PLATFORM_LABELS } from "@/lib/labels";
import type { Holster, Platform } from "@/generated/prisma/enums";

export const metadata = { title: "Ranking · RATZ" };

type Cfg = { platform: Platform; holster: Holster; leaderId: string; timeMs: number; people: number };

export default async function RankingPage() {
  await requireUser();
  const [drills, best] = await Promise.all([
    db.drill.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    db.result.groupBy({
      by: ["drillId", "platform", "holster", "userId"],
      where: { isClean: true, user: { isApproved: true } },
      _min: { mainTimeMs: true },
    }),
  ]);

  // Najlepszy czas w każdej konfiguracji + liczba osób z czystym przebiegiem.
  const byDrill = new Map<string, Map<string, Cfg>>();
  for (const b of best) {
    const cfgs = byDrill.get(b.drillId) ?? new Map<string, Cfg>();
    byDrill.set(b.drillId, cfgs);
    const key = `${b.platform}|${b.holster}`;
    const t = b._min.mainTimeMs!;
    const c = cfgs.get(key);
    if (!c) cfgs.set(key, { platform: b.platform, holster: b.holster, leaderId: b.userId, timeMs: t, people: 1 });
    else {
      c.people++;
      if (t < c.timeMs) Object.assign(c, { leaderId: b.userId, timeMs: t });
    }
  }
  const users = await db.user.findMany({
    where: { id: { in: [...new Set(best.map((b) => b.userId))] } },
    select: { id: true, displayName: true },
  });
  const names = new Map(users.map((u) => [u.id, u.displayName]));

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <h1 className="flex items-center gap-2 text-2xl font-bold">
        <Trophy className="size-7 text-accent" aria-hidden /> Ranking
      </h1>
      <p className="mt-1 text-base text-muted">
        Liczą się tylko czyste przebiegi (wszystkie trafienia w A), osobno dla każdej platformy i kabury.
        To nie zawody — porównuj się przede wszystkim ze sobą.
      </p>
      <ul className="mt-5 flex flex-col gap-3">
        {drills.map((d) => {
          const cfgs = [...(byDrill.get(d.id)?.values() ?? [])].sort((a, b) => b.people - a.people);
          return (
            <li key={d.id} className="rounded-xl border border-line bg-surface p-3">
              <Link href={`/drille/${d.slug}#ranking`} className="flex items-center gap-2">
                <span className="flex-1 text-lg font-semibold">{d.name}</span>
                <ChevronRight className="size-5 text-muted" aria-hidden />
              </Link>
              {cfgs.length === 0 ? (
                <p className="mt-1 text-sm text-muted">Brak czystych przebiegów.</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-1">
                  {cfgs.map((c) => (
                    <li key={`${c.platform}${c.holster}`}>
                      <Link href={`/drille/${d.slug}?p=${c.platform}&k=${c.holster}#ranking`}
                        className="flex min-h-11 items-center gap-3 rounded-lg bg-surface-2 px-3 text-base">
                        <span className="min-w-0 flex-1 truncate text-muted">
                          {PLATFORM_LABELS[c.platform]} · {HOLSTER_LABELS[c.holster]}
                        </span>
                        <span className="truncate">{names.get(c.leaderId)}</span>
                        <span className="font-bold tabular-nums">{formatTime(c.timeMs)}</span>
                        <span className="text-sm text-muted">({c.people})</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
