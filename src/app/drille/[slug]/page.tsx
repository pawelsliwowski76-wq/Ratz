import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus, Trophy } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { formatDay, formatDistance, formatTime, formatWeek } from "@/lib/format";
import { cleanSessions, computeTrend, movingAverage, weeklyAccuracy } from "@/lib/trends";
import { TrendBadge } from "@/components/trend-badge";
import { AccuracyChart } from "@/components/accuracy-chart";
import { HOLSTER_LABELS, HOLSTERS, PLATFORM_LABELS, defaultStart, isReadyPosition, parsePlatforms } from "@/lib/labels";
import { getLeaderboard } from "@/lib/stats";
import type { Holster, Platform } from "@/generated/prisma/enums";
import { StartNav } from "./start-nav";
import { ProgressChart, type ProgressPoint, type TrendPoint } from "./progress-chart";

export default async function DrillPage({ params, searchParams }: PageProps<"/drille/[slug]">) {
  const me = await requireUser();
  const { slug } = await params;
  const sp = await searchParams;
  const drill = await db.drill.findUnique({ where: { slug } });
  if (!drill || (!drill.isActive && me.role !== "ADMIN")) notFound();

  const platforms = parsePlatforms(drill.allowedPlatforms);
  // Konfiguracja: z adresu, a domyślnie ta z ostatniego wyniku użytkownika w tym drillu.
  const last = await db.result.findFirst({
    where: { userId: me.id, drillId: drill.id },
    orderBy: [{ trainedOn: "desc" }, { createdAt: "desc" }],
    select: { platform: true, holster: true },
  });
  const platform: Platform = platforms.includes(sp.p as Platform)
    ? (sp.p as Platform)
    : last && platforms.includes(last.platform) ? last.platform : platforms[0];
  const holster: Holster = HOLSTERS.includes(sp.k as Holster)
    ? (sp.k as Holster)
    : last?.holster ?? defaultStart(platform);
  const cfgHref = (p: Platform, k: Holster) => `/drille/${drill.slug}?p=${p}&k=${k}`;

  const [mine, board] = await Promise.all([
    db.result.findMany({
      where: { userId: me.id, drillId: drill.id, platform, holster },
      orderBy: [{ trainedOn: "asc" }, { createdAt: "asc" }],
    }),
    getLeaderboard(drill.id, platform, holster),
  ]);

  const avg = drill.timeMode === "AVG_PER_REP";
  const cleanMine = mine.filter((r) => r.isClean);
  const pb = cleanMine.length ? Math.min(...cleanMine.map((r) => r.mainTimeMs)) : null;
  const perDay = new Map<number, number>();
  const points: ProgressPoint[] = mine.map((r) => {
    const t = r.trainedOn.getTime();
    const n = perDay.get(t) ?? 0;
    perDay.set(t, n + 1);
    return {
      x: t + n * 60 * 60 * 1000, // kolejne przebiegi z jednego dnia lekko przesunięte
      seconds: r.mainTimeMs / 1000,
      clean: r.isClean,
      day: formatDay(r.trainedOn),
      hits: `${r.alphaHits}/${r.shots}`,
    };
  });

  const sessions = cleanSessions(mine);
  const trend = computeTrend(sessions);
  const trendLine: TrendPoint[] = movingAverage(sessions).map((m) => ({
    x: m.day,
    seconds: m.avgMs / 1000,
    day: formatDay(new Date(m.day)),
  }));
  const weeks = weeklyAccuracy(mine).map((w) => {
    const f = formatWeek(w.weekStart);
    return { x: f.short, label: f.long, pct: w.pct, clean: w.clean, runs: w.runs };
  });

  const pill = (active: boolean) =>
    `flex min-h-11 items-center rounded-lg border px-3 text-base ${active ? "border-accent bg-accent text-accent-fg" : "border-line bg-surface-2"}`;

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <h1 className="text-2xl font-bold">{drill.name}</h1>
      <p className="mt-1 text-base text-muted">{drill.description}</p>
      <p className="mt-1 text-base">
        <span className="text-muted">{formatDistance(drill.distanceMinM, drill.distanceMaxM)} · {drill.defaultShots} strz.
        {avg ? ` · ${drill.reps} powt. (liczy się średnia)` : ""} ·</span> Cel: {drill.goal}
      </p>

      <section className="mt-5 flex flex-col gap-2" aria-label="Konfiguracja">
        {platforms.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {platforms.map((p) => (
              <Link key={p} href={cfgHref(p, p === "RIFLE" && !isReadyPosition(holster) ? defaultStart(p) : holster)} className={pill(p === platform)}>
                {PLATFORM_LABELS[p]}
              </Link>
            ))}
          </div>
        )}
        <StartNav baseHref={`/drille/${drill.slug}?p=${platform}`} value={holster} />
      </section>

      <Link href={`/wyniki/nowy?drill=${drill.slug}&platform=${platform}&holster=${holster}`}
        className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-lg font-semibold text-accent-fg">
        <Plus className="size-5" aria-hidden /> Dodaj wynik
      </Link>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Twój postęp</h2>
        {mine.length === 0 ? (
          <p className="mt-2 text-muted">Brak Twoich wyników w tej konfiguracji.</p>
        ) : (
          <>
            <p className="mt-1 text-base">
              <span className="text-muted">Rekord{avg ? " (średnia)" : ""}:</span>{" "}
              <span className="text-xl font-bold">{pb != null ? formatTime(pb) : "—"}</span>
              <span className="text-muted"> · czystych {cleanMine.length} z {mine.length}</span>
            </p>
            <div className="mt-1 text-base"><TrendBadge trend={trend} long /></div>
            <div className="mt-3">
              <ProgressChart points={points} trend={trendLine} bestSeconds={pb != null ? pb / 1000 : null} />
            </div>
            <h3 className="mt-6 text-lg font-semibold">Celność w kolejnych tygodniach</h3>
            <p className="text-sm text-muted">Procent przebiegów ze wszystkimi trafieniami w A</p>
            <div className="mt-2"><AccuracyChart weeks={weeks} /></div>
            <details className="mt-3">
              <summary className="cursor-pointer text-base text-muted">Tabela wyników</summary>
              <table className="mt-2 w-full text-base tabular-nums">
                <thead className="text-left text-sm text-muted">
                  <tr><th className="py-1 font-normal">Data</th><th className="font-normal">Czas</th><th className="font-normal">A</th></tr>
                </thead>
                <tbody>
                  {[...mine].reverse().map((r) => (
                    <tr key={r.id} className="border-t border-line">
                      <td className="py-1">{formatDay(r.trainedOn)}</td>
                      <td>{formatTime(r.mainTimeMs)}</td>
                      <td className={r.isClean ? "text-ok" : "text-muted"}>{r.alphaHits}/{r.shots}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </section>

      <section className="mt-8" id="ranking">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <Trophy className="size-5 text-accent" aria-hidden /> Ranking
        </h2>
        <p className="text-sm text-muted">
          {PLATFORM_LABELS[platform]} · {HOLSTER_LABELS[holster]} · tylko czyste przebiegi, najlepszy czas każdej osoby
        </p>
        {board.length === 0 ? (
          <p className="mt-2 text-muted">Nikt jeszcze nie ma czystego przebiegu w tej konfiguracji.</p>
        ) : (
          <ol className="mt-3 flex flex-col gap-2">
            {board.map((e) => (
              <li key={e.userId}
                className={`flex items-center gap-3 rounded-xl border p-3 ${e.userId === me.id ? "border-accent" : "border-line"} bg-surface`}>
                <span className="w-8 text-center text-xl font-bold tabular-nums text-muted">{e.rank}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-semibold">{e.displayName}</p>
                  <p className="text-sm text-muted">
                    {formatDay(e.trainedOn)}
                    {e.distanceM != null ? ` · ${e.distanceM.toLocaleString("pl-PL")} m` : ""} · czystych: {e.cleanRuns}
                  </p>
                </div>
                <span className="text-xl font-bold tabular-nums">{formatTime(e.timeMs)}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
