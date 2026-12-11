import { db } from "@/lib/db";

/** Nazwy wyświetlane są w rankingu, więc muszą być unikalne (bez względu na wielkość liter). */
export async function isDisplayNameTaken(name: string, exceptUserId?: string): Promise<boolean> {
  const users = await db.user.findMany({ select: { id: true, displayName: true } });
  const n = name.trim().toLocaleLowerCase("pl");
  return users.some((u) => u.id !== exceptUserId && u.displayName.toLocaleLowerCase("pl") === n);
}
