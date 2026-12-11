import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/dal";
import { DrillForm } from "../drill-form";
import { saveDrill } from "../actions";

export const metadata = { title: "Nowy drill · Admin · RATZ" };

export default async function NewDrillPage() {
  await requireAdmin();
  const last = await db.drill.aggregate({ _max: { sortOrder: true } });
  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold">Nowy drill</h2>
      <DrillForm
        saveAction={saveDrill.bind(null, null)}
        initial={{
          name: "",
          description: "",
          goal: "",
          distanceMinM: "",
          distanceMaxM: "",
          defaultShots: "",
          reps: "1",
          timeMode: "TOTAL",
          splitLabel: "",
          allowedPlatforms: "PISTOL",
          sortOrder: String((last._max.sortOrder ?? 0) + 10),
          isActive: true,
        }}
      />
    </div>
  );
}
