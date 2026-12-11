import Link from "next/link";
import { ChevronRight, CircleCheck, ListChecks, Plus, Trophy } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { formatDay, formatDistance, formatTime } from "@/lib/format";
import { HOLSTER_LABELS, PLATFORM_LABELS } from "@/lib/labels";
import { getPersonalBests, getUserSummary } from "@/lib/stats";
import { cleanSessions, computeTrend, weeklyAccuracy, type RunLike } from "@/lib/trends";
import { formatWeek } from "@/lib/format";
import { TrendBadge } from "@/components/trend-badge";
import { AccuracyChart } from "@/components/accuracy-chart";
import { Motto } from "@/components/motto";

export default async function Dashboard() {
  const me = await requireUser();
  const [summary, pbs, recent, drills] = await Promise.all([
    getUserSummary(me.id),
    getPersonalBests(me.id),
    db.result.findMany({
      where: { userId: me.id },
      orderBy: [{ trainedOn: "desc" }, { createdAt: "desc" }],
      take: 5,
      include: { drill: { select: { name: true, slug: true } } },
    }),
    db.drill.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  const allRuns = await db.result.findMany({
    where: { userId: me.id },
    select: { drillId: true, platform: true, holster: true, trainedOn: true, mainTimeMs: true, isClean: true },
  });
  // Trend dla każdej konfiguracji z rekordem.
  const byCfg = new Map<string, RunLike[]>();
  for (const r of allRuns) {
    const k = `${r.drillId}|${r.platform}|${r.holster}`;
    byCfg.set(k, [...(byCfg.get(k) ?? []), r]);
  }
  const trendFor = (drillId: string, platform: string, holster: string) =>
    computeTrend(cleanSessions(byCfg.get(`${drillId}|${platform}|${holster}`) ?? []));
  // Celność ogółem — ostatnie 12 tygodni z treningami.
  const weeks = weeklyAccuracy(allRuns).slice(-12).map((w) => {
    const f = formatWeek(w.weekStart);
    return { x: f.short, label: f.long, pct: w.pct, clean: w.clean, runs: w.runs };
  });
  const cleanPct = summary.results ? Math.round((summary.clean / summary.results) * 100) : 0;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <Motto />
      <h1 className="mt-4 text-2xl font-bold">Cześć, {me.displayName}</h1>
      <p className="text-base text-muted">
        {summary.lastTrainedOn ? `Ostatni trening: ${formatDay(summary.lastTrainedOn)}` : "Nie masz jeszcze wyników — zacznij od dodania przebiegu."}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Link href="/wyniki/nowy"
          className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-lg font-semibold text-accent-fg">
          <Plus className="size-6" aria-hidden /> Dodaj wynik
        </Link>
        <Link href="/ranking"
          className="flex min-h-14 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-lg font-semibold">
          <Trophy className="size-6 text-accent" aria-hidden /> Ranking
        </Link>
      </div>

      {summary.results > 0 && (
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Przebiegi", summary.results.toLocaleString("pl-PL")],
            ["Czyste", `${cleanPct}%`],
            ["Dni treningowe", summary.trainingDays.toLocaleString("pl-PL")],
            ["Amunicja", summary.ammo.toLocaleString("pl-PL")],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-line bg-surface p-3">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="text-2xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {weeks.length > 1 && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Celność</h2>
          <p className="text-sm text-muted">Procent czystych przebiegów w kolejnych tygodniach (wszystkie drille)</p>
          <div className="mt-2"><AccuracyChart weeks={weeks} /></div>
        </section>
      )}

      {pbs.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Twoje rekordy i trend</h2>
          <p className="text-sm text-muted">
            Najlepszy czysty przebieg w każdej konfiguracji. Trend: średnia z ostatnich (do 3) treningów vs tylu samo wcześniejszych.
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {pbs.map((pb) => (
              <li key={`${pb.drillId}-${pb.platform}-${pb.holster}`}>
                <Link href={`/drille/${pb.drillSlug}?p=${pb.platform}&k=${pb.holster}`}
                  className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-semibold">{pb.drillName}</p>
                    <p className="text-sm text-muted">{PLATFORM_LABELS[pb.platform]} · {HOLSTER_LABELS[pb.holster]}</p>
                    <p className="text-sm"><TrendBadge trend={trendFor(pb.drillId, pb.platform, pb.holster)} /></p>
                  </div>
                  <span className="text-right text-xl font-bold tabular-nums">
                    {formatTime(pb.timeMs)}
                    {pb.avgPerRep && <span className="block text-sm font-normal text-muted">średnio</span>}
                  </span>
                  <ChevronRight className="size-5 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {recent.length > 0 && (
        <section className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-semibold">Ostatnie wyniki</h2>
            <Link href="/wyniki" className="flex items-center gap-1 text-base text-accent">
              <ListChecks className="size-5" aria-hidden /> Wszystkie
            </Link>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {recent.map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold">{r.drill.name}</p>
                  <p className="text-sm text-muted">{formatDay(r.trainedOn)} · {PLATFORM_LABELS[r.platform]}</p>
                </div>
                <span className={`flex items-center gap-1 text-base ${r.isClean ? "text-ok" : "text-muted"}`}>
                  {r.isClean && <CircleCheck className="size-4" aria-hidden />}
                  {r.alphaHits}/{r.shots}
                </span>
                <span className="text-lg font-bold tabular-nums">{formatTime(r.mainTimeMs)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Drille</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {drills.map((d) => (
            <li key={d.id}>
              <Link href={`/drille/${d.slug}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-semibold">{d.name}</p>
                  <p className="text-sm text-muted">
                    {formatDistance(d.distanceMinM, d.distanceMaxM)} · {d.defaultShots} strz. · {d.goal}
                  </p>
                </div>
                <ChevronRight className="size-5 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
