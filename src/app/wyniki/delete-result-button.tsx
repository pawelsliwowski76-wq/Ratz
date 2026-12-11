"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteResult } from "./actions";

export function DeleteResultButton({ resultId, label }: { resultId: string; label: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (window.confirm(`Usunąć wynik: ${label}?`)) startTransition(() => deleteResult(resultId));
      }}
      className="flex min-h-11 items-center gap-1 rounded-lg px-3 text-base text-danger disabled:opacity-50"
    >
      <Trash2 className="size-5" aria-hidden /> {pending ? "Usuwanie…" : "Usuń"}
    </button>
  );
}
