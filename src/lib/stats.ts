import { db } from "@/lib/db";
import type { Holster, Platform } from "@/generated/prisma/enums";

export type LeaderboardEntry = {
  rank: number;
  userId: string;
  displayName: string;
  timeMs: number;
  splitTimeMs: number | null;
  trainedOn: Date;
  distanceM: number | null;
  cleanRuns: number;
};

/**
 * Ranking jednego drilla w jednej konfiguracji (platforma + kabura/start).
 * Tylko czyste przebiegi (wszystkie w A); każdy strzelec raz — jego najlepszy czas.
 * Remis: lepsze miejsce ma ten, kto osiągnął czas wcześniej; ex aequo dostają ten sam numer.
 */
export async function getLeaderboard(
  drillId: string,
  platform: Platform,
  holster: Holster,
): Promise<LeaderboardEntry[]> {
  const where = { drillId, platform, holster, isClean: true, user: { isApproved: true } };
  const best = await db.result.groupBy({
    by: ["userId"],
    where,
    _min: { mainTimeMs: true },
    _count: { _all: true },
  });
  if (best.length === 0) return [];

  const rows = await Promise.all(
    best.map((b) =>
      db.result.findFirst({
        where: { ...where, userId: b.userId, mainTimeMs: b._min.mainTimeMs! },
        orderBy: [{ trainedOn: "asc" }, { createdAt: "asc" }],
        include: { user: { select: { displayName: true } } },
      }),
    ),
  );
  const counts = new Map(best.map((b) => [b.userId, b._count._all]));
  const entries = rows
    .filter((r) => r !== null)
    .sort((a, b) => a.mainTimeMs - b.mainTimeMs || a.trainedOn.getTime() - b.trainedOn.getTime());

  let rank = 0;
  return entries.map((r, i) => {
    if (i === 0 || r.mainTimeMs !== entries[i - 1].mainTimeMs) rank = i + 1;
    return {
      rank,
      userId: r.userId,
      displayName: r.user.displayName,
      timeMs: r.mainTimeMs,
      splitTimeMs: r.splitTimeMs,
      trainedOn: r.trainedOn,
      distanceM: r.distanceM,
      cleanRuns: counts.get(r.userId) ?? 0,
    };
  });
}

export type PersonalBest = {
  drillId: string;
  drillName: string;
  drillSlug: string;
  avgPerRep: boolean;
  platform: Platform;
  holster: Holster;
  timeMs: number;
};

/** Rekordy osobiste: najlepszy czysty czas w każdym drillu i konfiguracji. */
export async function getPersonalBests(userId: string): Promise<PersonalBest[]> {
  const groups = await db.result.groupBy({
    by: ["drillId", "platform", "holster"],
    where: { userId, isClean: true },
    _min: { mainTimeMs: true },
  });
  if (groups.length === 0) return [];
  const drills = await db.drill.findMany({
    where: { id: { in: [...new Set(groups.map((g) => g.drillId))] } },
    select: { id: true, name: true, slug: true, sortOrder: true, timeMode: true },
  });
  const byId = new Map(drills.map((d) => [d.id, d]));
  return groups
    .map((g) => {
      const d = byId.get(g.drillId)!;
      return {
        drillId: g.drillId,
        drillName: d.name,
        drillSlug: d.slug,
        avgPerRep: d.timeMode === "AVG_PER_REP",
        platform: g.platform,
        holster: g.holster,
        timeMs: g._min.mainTimeMs!,
      };
    })
    .sort(
      (a, b) =>
        byId.get(a.drillId)!.sortOrder - byId.get(b.drillId)!.sortOrder ||
        a.platform.localeCompare(b.platform) ||
        a.holster.localeCompare(b.holster),
    );
}

export type UserSummary = {
  results: number;
  clean: number;
  trainingDays: number;
  ammo: number;
  lastTrainedOn: Date | null;
};

export async function getUserSummary(userId: string): Promise<UserSummary> {
  const rows = await db.result.findMany({
    where: { userId },
    select: { isClean: true, trainedOn: true, ammoUsed: true, shots: true },
  });
  const days = new Set(rows.map((r) => r.trainedOn.getTime()));
  return {
    results: rows.length,
    clean: rows.filter((r) => r.isClean).length,
    trainingDays: days.size,
    // amunicja: wpisana, a gdy brak — przynajmniej strzały z przebiegu
    ammo: rows.reduce((sum, r) => sum + (r.ammoUsed ?? r.shots), 0),
    lastTrainedOn: days.size ? new Date(Math.max(...days)) : null,
  };
}
