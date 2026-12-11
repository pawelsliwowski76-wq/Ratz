"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/dal";
import { parseDecimal } from "@/lib/format";
import { PLATFORMS, TIME_MODES } from "@/lib/labels";
import { formValues, type FormState } from "@/lib/form-state";

const decimal = (label: string) =>
  z
    .union([z.string(), z.null()])
    .transform((v) => parseDecimal(v))
    .refine((n) => n === null || (!Number.isNaN(n) && n > 0 && n <= 1000), {
      message: `${label}: podaj liczbę większą od 0 (np. 7 albo 7,5).`,
    });

const intField = (label: string, min: number, max: number) =>
  z.coerce
    .number({ message: `${label}: podaj liczbę.` })
    .int(`${label}: podaj liczbę całkowitą.`)
    .min(min, `${label}: co najmniej ${min}.`)
    .max(max, `${label}: najwyżej ${max}.`);

const drillSchema = z
  .object({
    name: z.string().trim().min(2, "Podaj nazwę.").max(80),
    description: z.string().trim().min(5, "Opisz przebieg drilla.").max(1000),
    goal: z.string().trim().min(2, "Podaj cel ćwiczenia.").max(300),
    distanceMinM: decimal("Dystans"),
    distanceMaxM: decimal("Dystans maks."),
    defaultShots: intField("Liczba strzałów", 1, 200),
    reps: intField("Powtórzenia", 1, 100),
    timeMode: z.enum(TIME_MODES),
    splitLabel: z.string().trim().max(60),
    allowedPlatforms: z.array(z.enum(PLATFORMS)).min(1, "Wybierz co najmniej jedną platformę."),
    sortOrder: intField("Kolejność", 0, 100000),
    isActive: z.boolean(),
  })
  .superRefine((d, ctx) => {
    if (d.distanceMinM === null) {
      ctx.addIssue({ code: "custom", path: ["distanceMinM"], message: "Podaj dystans." });
    }
    if (d.distanceMinM !== null && d.distanceMaxM !== null && d.distanceMaxM < d.distanceMinM) {
      ctx.addIssue({
        code: "custom",
        path: ["distanceMaxM"],
        message: "Dystans maks. nie może być mniejszy niż minimalny.",
      });
    }
    if (d.timeMode === "AVG_PER_REP" && d.reps < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["reps"],
        message: "Średni czas powtórzenia ma sens dla co najmniej 2 powtórzeń.",
      });
    }
  });

function readForm(formData: FormData) {
  return {
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
    goal: formData.get("goal") ?? "",
    distanceMinM: formData.get("distanceMinM"),
    distanceMaxM: formData.get("distanceMaxM"),
    defaultShots: formData.get("defaultShots"),
    reps: formData.get("reps") || "1",
    timeMode: formData.get("timeMode"),
    splitLabel: formData.get("splitLabel") ?? "",
    allowedPlatforms: formData.getAll("allowedPlatforms"),
    sortOrder: formData.get("sortOrder") || "0",
    isActive: formData.get("isActive") === "on",
  };
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/ł/g, "l")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "drill"
  );
}

async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name);
  for (let i = 1; ; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (!(await db.drill.findUnique({ where: { slug } }))) return slug;
  }
}

export async function saveDrill(
  drillId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const me = await requireAdmin();
  const values = formValues(formData);
  const parsed = drillSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors, values, error: "Popraw zaznaczone pola." };
  }
  const d = parsed.data;
  const data = {
    name: d.name,
    description: d.description,
    goal: d.goal,
    distanceMinM: d.distanceMinM!,
    distanceMaxM: d.distanceMaxM === d.distanceMinM ? null : d.distanceMaxM,
    defaultShots: d.defaultShots,
    reps: d.reps,
    timeMode: d.timeMode,
    splitLabel: d.splitLabel || null,
    allowedPlatforms: d.allowedPlatforms.join(","),
    sortOrder: d.sortOrder,
    isActive: d.isActive,
  };

  if (drillId) {
    const existing = await db.drill.findUnique({ where: { id: drillId } });
    if (!existing) return { error: "Drill nie istnieje.", values };
    await db.drill.update({ where: { id: drillId }, data });
  } else {
    await db.drill.create({
      data: { ...data, slug: await uniqueSlug(d.name), createdById: me.id },
    });
  }
  revalidatePath("/", "layout");
  redirect("/admin/drille");
}

export async function setDrillActive(drillId: string, isActive: boolean): Promise<void> {
  await requireAdmin();
  await db.drill.update({ where: { id: drillId }, data: { isActive } });
  revalidatePath("/", "layout");
}
