import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/dal";
import { DrillForm } from "../drill-form";
import { saveDrill } from "../actions";

export const metadata = { title: "Edycja drilla · Admin · RATZ" };

const num = (n: number | null) => (n == null ? "" : n.toLocaleString("pl-PL"));

export default async function EditDrillPage({ params }: PageProps<"/admin/drille/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const d = await db.drill.findUnique({ where: { id }, include: { _count: { select: { results: true } } } });
  if (!d) notFound();
  return (
    <div>
      <h2 className="text-xl font-semibold">Edycja: {d.name}</h2>
      {d._count.results > 0 && (
        <p className="mt-2 rounded-lg border border-accent p-3 text-base">
          Ten drill ma już {d._count.results} wyników. Zmiana liczby strzałów, powtórzeń albo
          trybu czasu zmieni sposób odczytu starych wyników — przy większych zmianach lepiej
          dodać nowy drill, a ten ukryć.
        </p>
      )}
      <div className="mt-4">
        <DrillForm
          saveAction={saveDrill.bind(null, d.id)}
          initial={{
            name: d.name,
            description: d.description,
            goal: d.goal,
            distanceMinM: num(d.distanceMinM),
            distanceMaxM: num(d.distanceMaxM),
            defaultShots: String(d.defaultShots),
            reps: String(d.reps),
            timeMode: d.timeMode,
            splitLabel: d.splitLabel ?? "",
            allowedPlatforms: d.allowedPlatforms,
            sortOrder: String(d.sortOrder),
            isActive: d.isActive,
          }}
        />
      </div>
    </div>
  );
}
