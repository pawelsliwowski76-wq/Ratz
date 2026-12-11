"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/dal";
import { isAdminEmail } from "@/lib/admin-email";
import { generateTempPassword, hashPassword } from "@/lib/password";

export type UserActionResult = { error?: string; tempPassword?: string; userName?: string };

/** Admin nie może zmieniać samego siebie ani właściciela serwera (ADMIN_EMAIL). */
async function loadTarget(userId: string) {
  const me = await requireAdmin();
  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target) return { error: "Użytkownik nie istnieje." } as const;
  if (target.id === me.id) return { error: "Nie możesz zmieniać własnego konta tutaj." } as const;
  if (isAdminEmail(target.email)) return { error: "Konta właściciela serwera nie można zmieniać." } as const;
  return { target } as const;
}

function done(): UserActionResult {
  revalidatePath("/admin");
  return {};
}

export async function approveUser(userId: string): Promise<UserActionResult> {
  const r = await loadTarget(userId);
  if ("error" in r) return r;
  await db.user.update({ where: { id: userId }, data: { isApproved: true } });
  return done();
}

/** Blokada: odbiera dostęp i wylogowuje (wyniki zostają). */
export async function blockUser(userId: string): Promise<UserActionResult> {
  const r = await loadTarget(userId);
  if ("error" in r) return r;
  await db.user.update({
    where: { id: userId },
    data: { isApproved: false, role: "USER", sessionVersion: { increment: 1 } },
  });
  return done();
}

/** Usunięcie — tylko dla kont bez wyników (np. odrzucona rejestracja). */
export async function deleteUser(userId: string): Promise<UserActionResult> {
  const r = await loadTarget(userId);
  if ("error" in r) return r;
  const results = await db.result.count({ where: { userId } });
  if (results > 0) {
    return { error: `To konto ma ${results} wyników — zamiast usuwać, zablokuj je.` };
  }
  await db.user.delete({ where: { id: userId } });
  return done();
}

export async function setRole(userId: string, role: "USER" | "ADMIN"): Promise<UserActionResult> {
  const r = await loadTarget(userId);
  if ("error" in r) return r;
  if (role === "ADMIN" && !r.target.isApproved) {
    return { error: "Najpierw zaakceptuj konto." };
  }
  await db.user.update({ where: { id: userId }, data: { role } });
  return done();
}

/** Reset hasła: nowe hasło tymczasowe pokazane adminowi raz; użytkownik musi je zmienić. */
export async function resetPassword(userId: string): Promise<UserActionResult> {
  const r = await loadTarget(userId);
  if ("error" in r) return r;
  const tempPassword = generateTempPassword();
  await db.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPassword(tempPassword),
      mustChangePassword: true,
      sessionVersion: { increment: 1 },
    },
  });
  revalidatePath("/admin");
  return { tempPassword, userName: r.target.displayName };
}
