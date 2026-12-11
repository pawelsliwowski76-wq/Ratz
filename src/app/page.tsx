import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { Crosshair, ListChecks, Plus, Ruler, Target } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { formatDistance } from "@/lib/format";

// Na razie: lista drilli dla zalogowanych. Docelowy dashboard powstanie w etapie 4.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <header className="mb-6 flex items-center gap-3">
        <Crosshair className="size-9 text-accent" aria-hidden />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">RATZ Shooting Center</h1>
          <p className="text-muted text-base">Baza ćwiczeń</p>
        </div>
      </header>
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Link href="/wyniki/nowy"
          className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-lg font-semibold text-accent-fg">
          <Plus className="size-6" aria-hidden /> Dodaj wynik
        </Link>
        <Link href="/wyniki"
          className="flex min-h-14 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-lg font-semibold">
          <ListChecks className="size-6 text-accent" aria-hidden /> Moje wyniki
        </Link>
      </div>
      <Suspense fallback={<p className="text-muted">Ładowanie…</p>}>
        <DrillList />
      </Suspense>
    </main>
  );
}

async function DrillList() {
  await connection();
  await requireUser();
  const drills = await db.drill.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <ul className="flex flex-col gap-3">
      {drills.map((d) => (
        <li key={d.id} className="rounded-xl border border-line bg-surface p-4">
          <h2 className="text-xl font-semibold">{d.name}</h2>
          <p className="mt-1 text-muted text-base">{d.description}</p>
          <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-base">
            <span className="flex items-center gap-1">
              <Ruler className="size-4 text-accent" aria-hidden />
              {formatDistance(d.distanceMinM, d.distanceMaxM)}
            </span>
            <span className="flex items-center gap-1">
              <Target className="size-4 text-accent" aria-hidden />
              {d.defaultShots} strz.
              {d.timeMode === "AVG_PER_REP" ? ` · ${d.reps} powt. (średnia)` : ""}
            </span>
          </p>
          <p className="mt-2 text-base"><span className="text-accent">Cel:</span> {d.goal}</p>
          <Link href={`/wyniki/nowy?drill=${d.slug}`}
            className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg border border-line bg-surface-2 px-3 text-base">
            <Plus className="size-5 text-accent" aria-hidden /> Dodaj wynik
          </Link>
        </li>
      ))}
    </ul>
  );
}
