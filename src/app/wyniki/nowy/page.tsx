import { db } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { formatDistance, todayIso } from "@/lib/format";
import { parsePlatforms } from "@/lib/labels";
import { ResultForm, type FormDrill } from "./result-form";

export const metadata = { title: "Dodaj wynik · RATZ" };

export default async function NewResultPage({ searchParams }: PageProps<"/wyniki/nowy">) {
  await requireUser();
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");

  const rows = await db.drill.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  const drills: FormDrill[] = rows.map((d) => ({
    id: d.id,
    name: d.name,
    description: d.description,
    goal: d.goal,
    distanceLabel: formatDistance(d.distanceMinM, d.distanceMaxM),
    distanceMinM: d.distanceMinM,
    distanceMaxM: d.distanceMaxM,
    defaultShots: d.defaultShots,
    reps: d.reps,
    timeMode: d.timeMode,
    splitLabel: d.splitLabel,
    platforms: parsePlatforms(d.allowedPlatforms),
  }));

  const today = todayIso();
  const day = /^\d{4}-\d{2}-\d{2}$/.test(one("data")) && one("data") <= today ? one("data") : today;
  const dist = one("dystans");
  const wanted = rows.find((d) => d.id === one("drill") || d.slug === one("drill"))?.id ?? "";

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6">
      <h1 className="mb-4 text-2xl font-bold">Dodaj wynik</h1>
      {drills.length === 0 ? (
        <p className="text-muted">Brak aktywnych drilli.</p>
      ) : (
        <ResultForm
          // nowy klucz po każdym zapisie = czysty formularz na kolejny przebieg
          key={one("t")}
          drills={drills}
          today={today}
          saved={one("zapisano") === "1"}
          initial={{
            drillId: wanted,
            platform: one("platform"),
            holster: one("holster"),
            trainedOn: day,
            distanceM: dist ? dist.replace(".", ",") : "",
          }}
        />
      )}
    </main>
  );
}
