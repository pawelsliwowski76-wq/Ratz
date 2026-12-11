"use client";

import { useActionState, useState } from "react";
import { CircleCheck, CircleAlert } from "lucide-react";
import { Field, FormAlert, SubmitButton, inputClass } from "@/components/form";
import { HOLSTER_LABELS, HOLSTERS, PLATFORM_LABELS } from "@/lib/labels";
import type { Holster, Platform, TimeMode } from "@/generated/prisma/enums";
import { saveResult } from "../actions";

export type FormDrill = {
  id: string;
  name: string;
  description: string;
  goal: string;
  distanceLabel: string;
  distanceMinM: number;
  distanceMaxM: number | null;
  defaultShots: number;
  reps: number;
  timeMode: TimeMode;
  splitLabel: string | null;
  platforms: Platform[];
};

export type ResultFormInitial = {
  drillId: string;
  platform: string;
  holster: string;
  trainedOn: string;
  distanceM: string;
};

const defaultHolster = (p: string): Holster => (p === "RIFLE" ? "READY" : "OWB");

function ChoiceGroup<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  error,
}: {
  legend: string;
  name: string;
  options: { value: T; label: string }[];
  value: string;
  onChange: (v: T) => void;
  error?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-base font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex min-h-12 cursor-pointer items-center rounded-lg border px-4 text-lg ${
              value === o.value ? "border-accent bg-accent text-accent-fg" : "border-line bg-surface-2"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
      {error && <p className="text-base text-danger" role="alert">{error}</p>}
    </fieldset>
  );
}

export function ResultForm({
  drills,
  initial,
  today,
  saved,
}: {
  drills: FormDrill[];
  initial: ResultFormInitial;
  today: string;
  saved: boolean;
}) {
  const [state, action] = useActionState(saveResult, {});
  const fe = state.fieldErrors ?? {};
  const v = state.values;

  const startDrill = drills.find((d) => d.id === (v?.drillId ?? initial.drillId)) ?? drills[0];
  const startPlatform = v?.platform ?? (startDrill.platforms.includes(initial.platform as Platform)
    ? initial.platform
    : startDrill.platforms[0]);

  const [drillId, setDrillId] = useState(startDrill.id);
  const [platform, setPlatform] = useState(startPlatform);
  const [holster, setHolster] = useState(v?.holster ?? (initial.holster || defaultHolster(startPlatform)));
  const [shots, setShots] = useState(v?.shots ?? String(startDrill.defaultShots));
  const [alphaHits, setAlphaHits] = useState(v?.alphaHits ?? "");

  const drill = drills.find((d) => d.id === drillId) ?? drills[0];

  function chooseDrill(id: string) {
    const d = drills.find((x) => x.id === id);
    if (!d) return;
    setDrillId(id);
    setShots(String(d.defaultShots));
    setAlphaHits("");
    if (!d.platforms.includes(platform as Platform)) {
      setPlatform(d.platforms[0]);
      setHolster(defaultHolster(d.platforms[0]));
    }
  }

  const nShots = Number(shots);
  const nHits = Number(alphaHits);
  const showClean = alphaHits !== "" && shots !== "" && nHits <= nShots;
  const clean = showClean && nHits === nShots;
  const avg = drill.timeMode === "AVG_PER_REP";

  return (
    <form action={action} className="flex flex-col gap-5">
      {saved && !state.error && (
        <FormAlert success="Wynik zapisany. Możesz wpisać kolejny przebieg." />
      )}
      <FormAlert error={state.error} />

      <Field label="Drill" name="drillId" error={fe.drillId}>
        <select
          id="drillId"
          name="drillId"
          value={drillId}
          onChange={(e) => chooseDrill(e.target.value)}
          className={inputClass}
        >
          {drills.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </Field>
      <div className="rounded-lg border border-line bg-surface p-3 text-base">
        <p>{drill.description}</p>
        <p className="mt-1 text-muted">
          {drill.distanceLabel} · {drill.defaultShots} strz.
          {avg ? ` · ${drill.reps} powtórzeń` : ""} · Cel: {drill.goal}
        </p>
      </div>

      <Field label="Data treningu" name="trainedOn" error={fe.trainedOn}>
        <input id="trainedOn" name="trainedOn" type="date" required max={today}
          defaultValue={v?.trainedOn ?? initial.trainedOn} className={inputClass} />
      </Field>

      {drill.platforms.length > 1 ? (
        <ChoiceGroup
          legend="Platforma"
          name="platform"
          value={platform}
          onChange={(p) => { setPlatform(p); setHolster(defaultHolster(p)); }}
          options={drill.platforms.map((p) => ({ value: p, label: PLATFORM_LABELS[p] }))}
          error={fe.platform}
        />
      ) : (
        <>
          <input type="hidden" name="platform" value={drill.platforms[0]} />
          <p className="text-base"><span className="text-muted">Platforma:</span> {PLATFORM_LABELS[drill.platforms[0]]}</p>
        </>
      )}

      <ChoiceGroup
        legend="Kabura / start"
        name="holster"
        value={holster}
        onChange={setHolster}
        options={HOLSTERS.map((h) => ({ value: h, label: HOLSTER_LABELS[h] }))}
        error={fe.holster}
      />

      {drill.distanceMaxM != null && (
        <Field label={`Dystans (m, ${drill.distanceLabel})`} name="distanceM" error={fe.distanceM}>
          <input id="distanceM" name="distanceM" inputMode="decimal" required
            defaultValue={v?.distanceM ?? initial.distanceM} className={inputClass} />
        </Field>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Field
          label={avg ? `Średni czas powtórzenia (s)` : "Czas całkowity (s)"}
          name="mainTime"
          error={fe.mainTime}
        >
          <input id="mainTime" name="mainTime" inputMode="decimal" required placeholder="np. 2,45"
            autoComplete="off" defaultValue={v?.mainTime} className={`${inputClass} text-2xl`} />
        </Field>
        {drill.splitLabel && (
          <Field label={`${drill.splitLabel} (s)`} name="splitTime" error={fe.splitTime} hint="Opcjonalnie.">
            <input id="splitTime" name="splitTime" inputMode="decimal" placeholder="np. 1,10"
              autoComplete="off" defaultValue={v?.splitTime} className={`${inputClass} text-2xl`} />
          </Field>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Strzały" name="shots" error={fe.shots}>
          <input id="shots" name="shots" inputMode="numeric" required value={shots}
            onChange={(e) => setShots(e.target.value)} className={`${inputClass} text-2xl`} />
        </Field>
        <Field label="Trafienia w A" name="alphaHits" error={fe.alphaHits}>
          <input id="alphaHits" name="alphaHits" inputMode="numeric" required value={alphaHits}
            onChange={(e) => setAlphaHits(e.target.value)} className={`${inputClass} text-2xl`} />
        </Field>
      </div>
      {showClean && (
        clean ? (
          <p className="flex items-center gap-2 text-lg text-ok">
            <CircleCheck className="size-6" aria-hidden /> Czysty przebieg — trafi do rankingu
          </p>
        ) : (
          <p className="flex items-center gap-2 text-lg text-muted">
            <CircleAlert className="size-6" aria-hidden /> Nie wszystkie w A — zapisze się w historii, bez rankingu
          </p>
        )
      )}

      <Field label="Zużyta amunicja" name="ammoUsed" error={fe.ammoUsed} hint="Opcjonalnie, np. z rozgrzewką.">
        <input id="ammoUsed" name="ammoUsed" inputMode="numeric" defaultValue={v?.ammoUsed} className={inputClass} />
      </Field>
      <Field label="Notatka" name="note" error={fe.note}>
        <textarea id="note" name="note" rows={2} maxLength={500} defaultValue={v?.note} className={inputClass} />
      </Field>

      <SubmitButton>Zapisz wynik</SubmitButton>
    </form>
  );
}
