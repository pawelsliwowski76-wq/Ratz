/**
 * Seed bazowych drilli. Idempotentny: drill istniejący (po `slug`) NIE jest
 * nadpisywany, więc zmiany admina w panelu przetrwają restart kontenera.
 */
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, TimeMode } from "../src/generated/prisma/client";

type SeedDrill = {
  slug: string;
  name: string;
  description: string;
  goal: string;
  distanceMinM: number;
  distanceMaxM?: number;
  defaultShots: number;
  reps?: number;
  timeMode?: TimeMode;
  splitLabel?: string;
  allowedPlatforms: string;
};

const PISTOL_OR_RIFLE = "PISTOL,RIFLE";

export const DRILLS: SeedDrill[] = [
  {
    slug: "bill-drill",
    name: "Bill Drill",
    description:
      "Dobycie broni na sygnał i oddanie 6 szybkich strzałów w strefę A tarczy.",
    goal: "Kontrola odrzutu i powtarzalny rytm strzału.",
    distanceMinM: 7,
    defaultShots: 6,
    splitLabel: "Pierwszy strzał (dobycie)",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "mozambique-drill",
    name: "Mozambique Drill / Failure to Stop",
    description:
      "2 szybkie strzały w korpus (strefa A), natychmiastowa zmiana punktu celowania i 1 precyzyjny strzał w głowę.",
    goal: "Zmiana priorytetu celu.",
    distanceMinM: 5,
    distanceMaxM: 7,
    defaultShots: 3,
    splitLabel: "Pierwszy strzał",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "el-presidente",
    name: "El Presidente",
    description:
      "3 tarcze w odstępie 1 m. Start tyłem do tarcz, obrót na sygnał, po 2 strzały do każdej tarczy, wymiana magazynka i ponownie po 2 strzały do każdej tarczy.",
    goal: "Koordynacja, przenoszenie ognia i przeładowanie pod presją.",
    distanceMinM: 10,
    defaultShots: 12,
    splitLabel: "Pierwszy strzał (po obrocie)",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "reload-1-r-1",
    name: "Reload Drill 1-R-1",
    description:
      "1 nabój w broni + zapasowy magazynek. 1 strzał (zamek w tylnym położeniu), szybka wymiana magazynka w przestrzeni roboczej i 1 strzał.",
    goal: "Automatyzm awaryjnego przeładowania.",
    distanceMinM: 7,
    defaultShots: 2,
    splitLabel: "Przeładowanie (strzał → strzał)",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "box-drill",
    name: "Box Drill",
    description:
      "2 tarcze. 2 strzały w korpus lewej tarczy, 2 w korpus prawej, 1 w głowę prawej i 1 w głowę lewej.",
    goal: "Płynne przejścia między celami i zarządzanie ogniem.",
    distanceMinM: 7,
    distanceMaxM: 10,
    defaultShots: 6,
    splitLabel: "Pierwszy strzał",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "barricade-drill",
    name: "Strzelanie zza zasłony / Barricade Drill",
    description:
      "Oddawanie strzałów z prawej i lewej strony barykady z postaw stojącej, klęczącej i niskiej bez opierania broni o przeszkodę.",
    goal: "Minimalizacja ekspozycji sylwetki i strzelanie ze słabszej strony.",
    distanceMinM: 7,
    distanceMaxM: 15,
    defaultShots: 6,
    splitLabel: "Pierwszy strzał",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "malfunction-drill",
    name: "Usuwanie zacięć / Malfunction Drill",
    description:
      'Amunicja ostra wymieszana losowo ze zbijakami. Po wystąpieniu "suchego strzału" natychmiastowa procedura Tap-Rack-Bang.',
    goal: "Bezwarunkowa reakcja na awarię broni.",
    distanceMinM: 7,
    defaultShots: 6,
    splitLabel: "Usunięcie zacięcia (klik → strzał)",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "shooting-on-the-move",
    name: "Strzelanie w ruchu / Shooting on the Move",
    description:
      "Płynny marsz (koci krok) w przód, w tył lub na boki z jednoczesnym prowadzeniem celnego ognia do strefy A.",
    goal: "Stabilizacja broni w ruchu.",
    distanceMinM: 5,
    distanceMaxM: 15,
    defaultShots: 6,
    splitLabel: "Pierwszy strzał",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "transition-drill",
    name: "Transition Drill – przejście z broni długiej na krótką",
    description:
      "Strzały z karabinka, po zacięciu lub pustym magazynku opuszczenie karabinka na zawieszeniu, dobycie pistoletu i kontynuacja ognia.",
    goal: "Błyskawiczna zmiana platformy strzeleckiej.",
    distanceMinM: 7,
    distanceMaxM: 10,
    defaultShots: 4,
    splitLabel: "Przejście (karabinek → pistolet)",
    allowedPlatforms: "RIFLE_PISTOL",
  },
  {
    slug: "stress-shoot",
    name: "Stress Shoot – strzelanie po wysiłku",
    description:
      "Krótki, intensywny wysiłek fizyczny (np. sprint, burpees), a następnie natychmiastowe oddanie precyzyjnych strzałów w mały cel.",
    goal: "Kontrola oddechu i tętna pod obciążeniem.",
    distanceMinM: 15,
    distanceMaxM: 25,
    defaultShots: 5,
    splitLabel: "Pierwszy strzał po wysiłku",
    allowedPlatforms: PISTOL_OR_RIFLE,
  },
  {
    slug: "draw-shot-3m",
    name: "Dobycie i strzał – 3 m",
    description:
      "10 powtórzeń. Na sygnał dobycie broni i 1 strzał w strefę A. Czas główny = średni czas jednego powtórzenia.",
    goal: "Maksymalna szybkość dobycia i budowanie pamięci mięśniowej chwytu.",
    distanceMinM: 3,
    defaultShots: 10,
    reps: 10,
    timeMode: TimeMode.AVG_PER_REP,
    splitLabel: "Najlepsze powtórzenie",
    allowedPlatforms: "PISTOL",
  },
  {
    slug: "draw-shot-10m",
    name: "Dobycie i strzał – 10 m",
    description:
      "10 powtórzeń. Na sygnał dobycie broni i 1 strzał w strefę A. Czas główny = średni czas jednego powtórzenia.",
    goal: "Wyhamowanie broni, zgranie przyrządów i płynna praca na spuście na średnim dystansie.",
    distanceMinM: 10,
    defaultShots: 10,
    reps: 10,
    timeMode: TimeMode.AVG_PER_REP,
    splitLabel: "Najlepsze powtórzenie",
    allowedPlatforms: "PISTOL",
  },
  {
    slug: "draw-shot-transfer-shot",
    name: "Dobycie, strzał, przeniesienie, strzał",
    description:
      "2 tarcze w odstępie 1–1,5 m. Dobycie na sygnał, 1 strzał w strefę A pierwszej tarczy, natychmiastowe przeniesienie wzroku i broni na drugą tarczę i 1 strzał w jej strefę A.",
    goal: "Szybka zmiana celu bez przeciągania broni.",
    distanceMinM: 7,
    defaultShots: 2,
    splitLabel: "Przeniesienie (split)",
    allowedPlatforms: "PISTOL",
  },
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });

  let created = 0;
  for (const [i, d] of DRILLS.entries()) {
    const existing = await db.drill.findUnique({ where: { slug: d.slug } });
    if (existing) continue;
    await db.drill.create({ data: { ...d, sortOrder: (i + 1) * 10 } });
    created++;
  }
  console.log(`Seed: ${created} new drill(s), ${DRILLS.length - created} already present.`);
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
