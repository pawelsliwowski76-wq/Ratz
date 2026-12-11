"use client";

import { useRouter } from "next/navigation";
import { StartPicker } from "@/components/start-picker";
import type { Holster } from "@/generated/prisma/enums";

/** Wybór startu na stronie drilla — zmienia adres (wykres i ranking dla tej konfiguracji). */
export function StartNav({ baseHref, value }: { baseHref: string; value: Holster }) {
  const router = useRouter();
  return <StartPicker value={value} onChange={(h) => router.replace(`${baseHref}&k=${h}`, { scroll: false })} />;
}
