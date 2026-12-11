import Link from "next/link";
import { CircleCheck, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { formatDay, formatTime } from "@/lib/format";
import { HOLSTER_LABELS, PLATFORM_LABELS } from "@/lib/labels";
import { DeleteResultButton } from "./delete-result-button";

export const metadata = { title: "Moje wyniki · RATZ" };

const PAGE_SIZE = 50;

export default async function MyResultsPage({ searchParams }: PageProps<"/wyniki">) {
  const me = await requireUser();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.strona) || 1);

  const [total, results] = await Promise.all([
    db.result.count({ where: { userId: me.id } }),
    db.result.findMany({
      where: { userId: me.id },
      orderBy: [{ trainedOn: "desc" }, { createdAt: "desc" }],
      include: { drill: { select: { name: true, timeMode: true, splitLabel: true } } },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Moje wyniki</h1>
        <Link href="/wyniki/nowy"
          className="flex min-h-12 items-center gap-2 rounded-lg bg-accent px-4 text-lg font-semibold text-accent-fg">
          <Plus className="size-5" aria-hidden /> Dodaj
        </Link>
      </div>
      {results.length === 0 ? (
        <p className="text-muted">Nie masz jeszcze wyników. Dodaj pierwszy przebieg.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {results.map((r) => (
            <li key={r.id} className="rounded-xl border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold">{r.drill.name}</p>
                  <p className="text-sm text-muted">
                    {formatDay(r.trainedOn)} · {PLATFORM_LABELS[r.platform]} · {HOLSTER_LABELS[r.holster]}
                    {r.distanceM != null ? ` · ${r.distanceM.toLocaleString("pl-PL")} m` : ""}
                  </p>
                </div>
                <p className="text-right text-2xl font-bold tabular-nums">
                  {formatTime(r.mainTimeMs)}
                  {r.drill.timeMode === "AVG_PER_REP" && (
                    <span className="block text-sm font-normal text-muted">średnio</span>
                  )}
                </p>
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-base">
                <span className={r.isClean ? "flex items-center gap-1 text-ok" : "text-muted"}>
                  {r.isClean && <CircleCheck className="size-5" aria-hidden />}
                  A: {r.alphaHits}/{r.shots}
                </span>
                {r.splitTimeMs != null && (
                  <span className="text-muted">
                    {r.drill.splitLabel ?? "Czas dodatkowy"}: {formatTime(r.splitTimeMs)}
                  </span>
                )}
                {r.ammoUsed != null && <span className="text-muted">Amunicja: {r.ammoUsed}</span>}
              </p>
              {r.note && <p className="mt-2 whitespace-pre-wrap text-base">{r.note}</p>}
              <div className="mt-2 flex justify-end">
                <DeleteResultButton resultId={r.id} label={`${r.drill.name}, ${formatDay(r.trainedOn)}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-between text-base">
          {page > 1 ? <Link href={`/wyniki?strona=${page - 1}`} className="text-accent underline">← Nowsze</Link> : <span />}
          <span className="text-muted">Strona {page} z {pages}</span>
          {page < pages ? <Link href={`/wyniki?strona=${page + 1}`} className="text-accent underline">Starsze →</Link> : <span />}
        </nav>
      )}
    </main>
  );
}
