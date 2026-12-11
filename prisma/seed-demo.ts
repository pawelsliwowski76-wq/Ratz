/**
 * Dane DEMO: 4 strzelców (e-maile @demo.local) z losowymi wynikami z ostatnich ~8 tygodni.
 *   npx tsx prisma/seed-demo.ts          — dodaje (najpierw usuwa poprzednie demo)
 *   npx tsx prisma/seed-demo.ts --usun   — tylko usuwa konta demo i ich wyniki
 * Hasło do kont demo: demo12345
 */
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import { PrismaClient, type Drill } from "../src/generated/prisma/client";
import type { Holster, Platform } from "../src/generated/prisma/enums";

const SHOOTERS = [
  { email: "kowal@demo.local", name: "Kowal (demo)", skill: 0.85, consistency: 0.8 },
  { email: "nowak@demo.local", name: "Nowak (demo)", skill: 1.0, consistency: 0.65 },
  { email: "wisnia@demo.local", name: "Wiśnia (demo)", skill: 1.15, consistency: 0.7 },
  { email: "zajac@demo.local", name: "Zając (demo)", skill: 1.3, consistency: 0.5 },
];

const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! }) });
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

/** Orientacyjny czas bazowy dobrego strzelca (s). */
function baseSeconds(d: Drill, platform: Platform, holster: Holster): number {
  let s = d.timeMode === "AVG_PER_REP" ? 1.1 : 1.0 + d.defaultShots * 0.3;
  if (d.distanceMinM >= 10) s *= 1.15;
  if (platform === "RIFLE") s *= 1.1;
  if (platform === "RIFLE_PISTOL") s *= 1.25;
  if (!holster.endsWith("READY") && holster !== "SUL" && holster !== "TEMPLE_INDEX") {
    s += holster.startsWith("IWB") ? 0.5 : 0.3; // dobycie
  }
  return s;
}

async function removeDemo() {
  const users = await db.user.findMany({ where: { email: { endsWith: "@demo.local" } }, select: { id: true } });
  const ids = users.map((u) => u.id);
  const r = await db.result.deleteMany({ where: { userId: { in: ids } } });
  await db.user.deleteMany({ where: { id: { in: ids } } });
  console.log(`Usunięto ${ids.length} kont demo i ${r.count} wyników.`);
}

async function main() {
  await removeDemo();
  if (process.argv.includes("--usun")) return;

  const drills = await db.drill.findMany({ where: { isActive: true } });
  const hash = await bcrypt.hash("demo12345", 12);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  let total = 0;

  for (const s of SHOOTERS) {
    const user = await db.user.create({
      data: { email: s.email, displayName: s.name, passwordHash: hash, isApproved: true },
    });
    // Każdy ma swoje ulubione drille i stały sprzęt.
    const myDrills = [...drills].sort(() => Math.random() - 0.5).slice(0, 6 + Math.floor(Math.random() * 4));
    const pistolStart: Holster = pick(["OWB", "OWB_DROP", "IWB_APPENDIX", "IWB_HIP"]);
    const rifleStart: Holster = pick(["LOW_READY", "HIGH_READY", "COMPRESSED_READY"]);
    const sessions = 8 + Math.floor(Math.random() * 6);
    const data = [];

    for (let i = 0; i < sessions; i++) {
      const daysAgo = Math.round(56 - (i * 56) / sessions + rnd(-2, 2));
      const day = new Date(today.getTime() - Math.max(0, daysAgo) * 86400000);
      const progress = i / sessions; // z czasem szybciej
      for (const d of myDrills.filter(() => Math.random() < 0.6)) {
        const platforms = d.allowedPlatforms.split(",") as Platform[];
        const platform = Math.random() < 0.75 ? platforms[0] : pick(platforms);
        const holster: Holster =
          platform === "RIFLE" ? rifleStart : Math.random() < 0.85 ? pistolStart : pick(["LOW_READY", "SUL", "CONTACT_READY"]);
        const runs = 1 + Math.floor(Math.random() * 3);
        for (let r = 0; r < runs; r++) {
          const seconds = baseSeconds(d, platform, holster) * s.skill * (1.15 - 0.15 * progress) * rnd(0.92, 1.12);
          const shots = d.defaultShots;
          const clean = Math.random() < s.consistency;
          const alphaHits = clean ? shots : Math.max(0, shots - 1 - Math.floor(Math.random() * Math.min(3, shots)));
          const mainTimeMs = Math.round(seconds * 1000 / 10) * 10;
          const splitTimeMs = d.splitLabel && Math.random() < 0.7
            ? Math.round(mainTimeMs * rnd(d.timeMode === "AVG_PER_REP" ? 0.8 : 0.3, d.timeMode === "AVG_PER_REP" ? 0.95 : 0.5) / 10) * 10
            : null;
          data.push({
            userId: user.id,
            drillId: d.id,
            trainedOn: day,
            platform,
            holster,
            mainTimeMs,
            splitTimeMs,
            shots,
            alphaHits,
            isClean: alphaHits === shots,
            ammoUsed: Math.random() < 0.5 ? shots + Math.floor(rnd(0, 10)) : null,
            distanceM: d.distanceMaxM != null ? pick([d.distanceMinM, d.distanceMaxM]) : null,
            note: Math.random() < 0.1 ? pick(["wiatr", "nowe przyrządy", "zmęczenie", "dobry dzień"]) : null,
          });
        }
      }
    }
    await db.result.createMany({ data });
    total += data.length;
    console.log(`${s.name}: ${data.length} wyników`);
  }
  console.log(`Razem: ${total} wyników demo. Hasło do kont demo: demo12345`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
