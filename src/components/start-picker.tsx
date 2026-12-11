"use client";

import { inputClass } from "@/components/form";
import {
  HOLSTER_LABELS,
  HOLSTER_TYPES,
  READY_POSITIONS,
  isReadyPosition,
} from "@/lib/labels";
import type { Holster } from "@/generated/prisma/enums";

/**
 * Wybór startu przebiegu: kabura albo pozycja gotowości, każda z listy rozwijanej.
 * Gdy podano `name`, wartość idzie w formularzu jako ukryte pole.
 */
export function StartPicker({
  value,
  onChange,
  name,
  error,
}: {
  value: Holster;
  onChange: (h: Holster) => void;
  name?: string;
  error?: string;
}) {
  const ready = isReadyPosition(value);
  const pill = (active: boolean) =>
    `flex min-h-12 cursor-pointer items-center rounded-lg border px-4 text-lg ${
      active ? "border-accent bg-accent text-accent-fg" : "border-line bg-surface-2"
    }`;

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-base font-medium">Start</legend>
      {name && <input type="hidden" name={name} value={value} />}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={pill(!ready)} aria-pressed={!ready}
          onClick={() => ready && onChange("OWB")}>
          Z kabury
        </button>
        <button type="button" className={pill(ready)} aria-pressed={ready}
          onClick={() => !ready && onChange("LOW_READY")}>
          Pozycja gotowości
        </button>
      </div>
      <select
        aria-label={ready ? "Pozycja gotowości" : "Kabura"}
        value={value}
        onChange={(e) => onChange(e.target.value as Holster)}
        className={inputClass}
      >
        {(ready ? READY_POSITIONS : HOLSTER_TYPES).map((h) => (
          <option key={h} value={h}>{HOLSTER_LABELS[h]}</option>
        ))}
      </select>
      {error && <p className="text-base text-danger" role="alert">{error}</p>}
    </fieldset>
  );
}
