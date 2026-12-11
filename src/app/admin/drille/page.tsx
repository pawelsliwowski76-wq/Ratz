import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/dal";
import { formatDistance } from "@/lib/format";
import { PLATFORM_LABELS, parsePlatforms } from "@/lib/labels";
import { setDrillActive } from "./actions";

export const metadata = { title: "Drille · Admin · RATZ" };

export default async function AdminDrillsPage() {
  await requireAdmin();
  const drills = await db.drill.findMany({
    orderBy: [{ isActive: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { results: true } } },
  });

  return (
    <div>
      <Link
        href="/admin/drille/nowy"
        className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-4 py-3 text-lg font-semibold text-accent-fg"
      >
        <Plus className="size-5" aria-hidden /> Nowy drill
      </Link>
      <ul className="mt-4 flex flex-col gap-3">
        {drills.map((d) => (
          <li
            key={d.id}
            className={`rounded-xl border border-line bg-surface p-4 ${d.isActive ? "" : "opacity-60"}`}
          >
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-lg font-semibold">{d.name}</span>
              {!d.isActive && <span className="text-sm text-danger">ukryty</span>}
            </div>
            <p className="text-sm text-muted">
              {formatDistance(d.distanceMinM, d.distanceMaxM)} · {d.defaultShots} strz.
              {d.reps > 1 ? ` · ${d.reps} powt.` : ""} ·{" "}
              {parsePlatforms(d.allowedPlatforms).map((p) => PLATFORM_LABELS[p]).join(", ")} ·
              kolejność {d.sortOrder} · wyników: {d._count.results}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link
                href={`/admin/drille/${d.id}`}
                className="min-h-11 rounded-lg border border-line bg-surface-2 px-3 py-2 text-base"
              >
                Edytuj
              </Link>
              <form action={setDrillActive.bind(null, d.id, !d.isActive)}>
                <button
                  type="submit"
                  className="min-h-11 rounded-lg border border-line bg-surface-2 px-3 py-2 text-base"
                >
                  {d.isActive ? "Ukryj" : "Przywróć"}
                </button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
