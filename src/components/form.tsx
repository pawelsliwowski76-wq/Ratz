"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-lg border border-line bg-surface-2 px-3 py-3 text-lg text-fg placeholder:text-muted focus:border-accent focus:outline-none";

export function Field({
  label,
  name,
  error,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-base font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-sm text-muted">{hint}</p>}
      {error && (
        <p className="text-base text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({
  children,
  pendingText = "Zapisywanie…",
  variant = "primary",
}: {
  children: ReactNode;
  pendingText?: string;
  variant?: "primary" | "secondary" | "danger";
}) {
  const { pending } = useFormStatus();
  const styles = {
    primary: "bg-accent text-accent-fg",
    secondary: "border border-line bg-surface-2 text-fg",
    danger: "border border-danger text-danger",
  }[variant];
  return (
    <button
      type="submit"
      disabled={pending}
      className={`min-h-12 rounded-lg px-4 py-3 text-lg font-semibold disabled:opacity-60 ${styles}`}
    >
      {pending ? pendingText : children}
    </button>
  );
}

export function FormAlert({ error, success }: { error?: string; success?: string }) {
  if (error)
    return (
      <p className="rounded-lg border border-danger p-3 text-base text-danger" role="alert">
        {error}
      </p>
    );
  if (success)
    return (
      <p className="rounded-lg border border-ok p-3 text-base text-ok" role="status">
        {success}
      </p>
    );
  return null;
}
