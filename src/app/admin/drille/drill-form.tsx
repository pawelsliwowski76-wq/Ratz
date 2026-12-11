"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormAlert, SubmitButton, inputClass } from "@/components/form";
import { PLATFORM_LABELS, PLATFORMS, TIME_MODE_LABELS, TIME_MODES } from "@/lib/labels";
import type { FormState } from "@/lib/form-state";

export type DrillFormValues = {
  name: string;
  description: string;
  goal: string;
  distanceMinM: string;
  distanceMaxM: string;
  defaultShots: string;
  reps: string;
  timeMode: string;
  splitLabel: string;
  allowedPlatforms: string;
  sortOrder: string;
  isActive: boolean;
};

export function DrillForm({
  saveAction,
  initial,
}: {
  /** saveDrill związany z id drilla (null = nowy) po stronie serwera */
  saveAction: (prev: FormState, formData: FormData) => Promise<FormState>;
  initial: DrillFormValues;
}) {
  const [state, action] = useActionState(saveAction, {});
  const fe = state.fieldErrors ?? {};
  // Po błędzie walidacji pokazujemy to, co admin wpisał, a nie wartości początkowe.
  const v = state.values;
  const val = (k: keyof DrillFormValues) => (v ? (v[k] ?? "") : String(initial[k]));
  const platforms = (v ? (v.allowedPlatforms ?? "") : initial.allowedPlatforms).split(",");
  const isActive = v ? v.isActive === "on" : initial.isActive;

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormAlert error={state.error} />
      <Field label="Nazwa" name="name" error={fe.name}>
        <input id="name" name="name" required maxLength={80} defaultValue={val("name")} className={inputClass} />
      </Field>
      <Field label="Opis przebiegu" name="description" error={fe.description}>
        <textarea id="description" name="description" required rows={4} maxLength={1000}
          defaultValue={val("description")} className={inputClass} />
      </Field>
      <Field label="Cel ćwiczenia" name="goal" error={fe.goal}>
        <input id="goal" name="goal" required maxLength={300} defaultValue={val("goal")} className={inputClass} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Dystans (m)" name="distanceMinM" error={fe.distanceMinM}>
          <input id="distanceMinM" name="distanceMinM" inputMode="decimal" required
            defaultValue={val("distanceMinM")} className={inputClass} />
        </Field>
        <Field label="Dystans maks. (m)" name="distanceMaxM" error={fe.distanceMaxM} hint="Tylko dla zakresu, np. 5–7 m.">
          <input id="distanceMaxM" name="distanceMaxM" inputMode="decimal"
            defaultValue={val("distanceMaxM")} className={inputClass} />
        </Field>
        <Field label="Liczba strzałów (łącznie)" name="defaultShots" error={fe.defaultShots}>
          <input id="defaultShots" name="defaultShots" inputMode="numeric" required
            defaultValue={val("defaultShots")} className={inputClass} />
        </Field>
        <Field label="Powtórzenia w serii" name="reps" error={fe.reps}>
          <input id="reps" name="reps" inputMode="numeric" required
            defaultValue={val("reps")} className={inputClass} />
        </Field>
      </div>
      <Field label="Czas główny" name="timeMode" error={fe.timeMode}>
        <select id="timeMode" name="timeMode" defaultValue={val("timeMode")} className={inputClass}>
          {TIME_MODES.map((m) => (
            <option key={m} value={m}>{TIME_MODE_LABELS[m]}</option>
          ))}
        </select>
      </Field>
      <Field label="Czas dodatkowy — etykieta" name="splitLabel" error={fe.splitLabel}
        hint="Np. „Pierwszy strzał (dobycie)”. Puste = pole ukryte w formularzu wyniku.">
        <input id="splitLabel" name="splitLabel" maxLength={60} defaultValue={val("splitLabel")} className={inputClass} />
      </Field>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-base font-medium">Dozwolone platformy</legend>
        {PLATFORMS.map((p) => (
          <label key={p} className="flex min-h-11 items-center gap-3 text-lg">
            <input type="checkbox" name="allowedPlatforms" value={p}
              defaultChecked={platforms.includes(p)} className="size-6 accent-[var(--color-accent)]" />
            {PLATFORM_LABELS[p]}
          </label>
        ))}
        {fe.allowedPlatforms && <p className="text-base text-danger" role="alert">{fe.allowedPlatforms}</p>}
      </fieldset>
      <div className="grid grid-cols-2 items-end gap-3">
        <Field label="Kolejność na liście" name="sortOrder" error={fe.sortOrder}>
          <input id="sortOrder" name="sortOrder" inputMode="numeric" defaultValue={val("sortOrder")} className={inputClass} />
        </Field>
        <label className="flex min-h-12 items-center gap-3 text-lg">
          <input type="checkbox" name="isActive" defaultChecked={isActive} className="size-6 accent-[var(--color-accent)]" />
          Aktywny
        </label>
      </div>
      <div className="flex gap-3">
        <SubmitButton>Zapisz</SubmitButton>
        <Link href="/admin/drille" className="min-h-12 rounded-lg border border-line px-4 py-3 text-lg">
          Anuluj
        </Link>
      </div>
    </form>
  );
}
