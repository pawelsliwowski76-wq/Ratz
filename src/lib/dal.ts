import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export type CurrentUser = {
  id: string;
  email: string;
  displayName: string;
  role: "USER" | "ADMIN";
  isApproved: boolean;
  mustChangePassword: boolean;
};

/**
 * Data Access Layer: bieżący użytkownik czytany z bazy przy każdym żądaniu.
 * Sesja jest nieważna, jeśli konto zniknęło albo sessionVersion się zmienił
 * (reset hasła / blokada) — wtedy zwracamy null.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  // Zawsze przy żądaniu (Auth.js losuje wartości przed odczytem ciasteczek).
  await connection();
  const session = await auth();
  if (!session?.userId) return null;
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      isApproved: true,
      mustChangePassword: true,
      sessionVersion: true,
    },
  });
  if (!user || user.sessionVersion !== session.sv) return null;
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    isApproved: user.isApproved,
    mustChangePassword: user.mustChangePassword,
  };
}

/** Zalogowany (konto może jeszcze czekać na akceptację). */
export async function requireSignedIn(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Zalogowany i zaakceptowany przez admina. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await requireSignedIn();
  if (!user.isApproved) redirect("/oczekuje");
  if (user.mustChangePassword) redirect("/konto?wymagana=1");
  return user;
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/");
  return user;
}
