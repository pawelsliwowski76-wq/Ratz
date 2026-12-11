"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/dal";
import { parseDecimal, todayIso } from "@/lib/format";
import { HOLSTERS, parsePlatforms } from "@/lib/labels";
import { formValues, type FormState } from "@/lib/form-state";
import type { Holster, Platform } from "@/generated/prisma/enums";

const MAX_TIME_S = 600;

/** Sekundy z pola ("2,45" / "2.45") → ms; null = puste; string = komunikat błędu. */
function parseSeconds(raw: FormDataEntryValue | null, label: string): number | null | string {
  const n = parseDecimal(raw);
  if (n === null) return null;
  if (Number.isNaN(n) || n <= 0) return `${label}: podaj czas w sekundach, np. 2,45.`;
  if (n > MAX_TIME_S) return `${label}: maksymalnie ${MAX_TIME_S} s.`;
  return Math.round(n * 1000);
}

function parseInt0(raw: FormDataEntryValue | null): number | null {
  const s = String(raw ?? "").trim();
  if (s === "") return null;
  return /^\d+$/.test(s) ? Number(s) : NaN;
}

export async function saveResult(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireUser();
  const values = formValues(formData);
  const fe: Record<string, string> = {};
  const fail = () => ({ fieldErrors: fe, values, error: "Popraw zaznaczone pola." });

  const drill = await db.drill.findFirst({
    where: { id: String(formData.get("drillId") ?? ""), isActive: true },
  });
  if (!drill) {
    fe.drillId = "Wybierz drill.";
    return fail();
  }

  // Data treningu: RRRR-MM-DD, nie z przyszłości.
  const day = String(formData.get("trainedOn") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(`${day}T00:00:00Z`))) {
    fe.trainedOn = "Podaj datę treningu.";
  } else if (day > todayIso()) {
    fe.trainedOn = "Data nie może być z przyszłości.";
  } else if (day < "2000-01-01") {
    fe.trainedOn = "Nieprawidłowa data.";
  }

  const platform = String(formData.get("platform") ?? "") as Platform;
  if (!parsePlatforms(drill.allowedPlatforms).includes(platform)) {
    fe.platform = "Wybierz platformę dozwoloną w tym drillu.";
  }
  const holster = String(formData.get("holster") ?? "") as Holster;
  if (!HOLSTERS.includes(holster)) fe.holster = "Wybierz kaburę / pozycję startową.";

  const mainTime = parseSeconds(formData.get("mainTime"), "Czas");
  if (mainTime === null) fe.mainTime = "Podaj czas.";
  else if (typeof mainTime === "string") fe.mainTime = mainTime;

  let splitTime: number | null = null;
  if (drill.splitLabel) {
    const s = parseSeconds(formData.get("splitTime"), drill.splitLabel);
    if (typeof s === "string") fe.splitTime = s;
    else if (s !== null && typeof mainTime === "number" && s > mainTime) {
      fe.splitTime = `${drill.splitLabel} nie może być dłuższy niż czas główny.`;
    } else splitTime = s;
  }

  const shots = parseInt0(formData.get("shots"));
  if (shots === null || Number.isNaN(shots) || shots < 1 || shots > 500) {
    fe.shots = "Podaj liczbę strzałów (1–500).";
  }
  const alphaHits = parseInt0(formData.get("alphaHits"));
  if (alphaHits === null || Number.isNaN(alphaHits)) {
    fe.alphaHits = "Podaj liczbę trafień w strefę A.";
  } else if (typeof shots === "number" && alphaHits > shots) {
    fe.alphaHits = "Trafień w A nie może być więcej niż strzałów.";
  }

  const ammoUsed = parseInt0(formData.get("ammoUsed"));
  if (ammoUsed !== null && (Number.isNaN(ammoUsed) || ammoUsed > 5000)) {
    fe.ammoUsed = "Podaj liczbę naboi (0–5000) albo zostaw puste.";
  }

  let distanceM: number | null = null;
  if (drill.distanceMaxM != null) {
    const d = parseDecimal(formData.get("distanceM"));
    if (d === null || Number.isNaN(d)) {
      fe.distanceM = "Podaj dystans, z którego strzelałeś.";
    } else if (d < drill.distanceMinM || d > drill.distanceMaxM) {
      fe.distanceM = `Dystans dla tego drilla: ${drill.distanceMinM}–${drill.distanceMaxM} m.`;
    } else distanceM = d;
  }

  const note = String(formData.get("note") ?? "").trim();
  if (note.length > 500) fe.note = "Notatka może mieć najwyżej 500 znaków.";

  if (Object.keys(fe).length) return fail();

  await db.result.create({
    data: {
      userId: me.id,
      drillId: drill.id,
      trainedOn: new Date(`${day}T00:00:00Z`),
      platform,
      holster,
      mainTimeMs: mainTime as number,
      splitTimeMs: splitTime,
      shots: shots as number,
      alphaHits: alphaHits as number,
      isClean: alphaHits === shots,
      ammoUsed,
      distanceM,
      note: note || null,
    },
  });
  revalidatePath("/", "layout");

  // Z powrotem do formularza z tymi samymi ustawieniami — na strzelnicy wpisuje się serię za serią.
  const qs = new URLSearchParams({ drill: drill.id, platform, holster, data: day, zapisano: "1", t: String(Date.now()) });
  if (distanceM !== null) qs.set("dystans", String(distanceM));
  redirect(`/wyniki/nowy?${qs}`);
}

export async function deleteResult(resultId: string): Promise<void> {
  const me = await requireUser();
  // Tylko własne wyniki — warunek userId w zapytaniu.
  await db.result.deleteMany({ where: { id: resultId, userId: me.id } });
  revalidatePath("/", "layout");
}
