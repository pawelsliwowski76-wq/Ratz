"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn } from "@/auth";
import { db } from "@/lib/db";
import { requireSignedIn } from "@/lib/dal";
import { hashPassword, MIN_PASSWORD_LENGTH, verifyPassword } from "@/lib/password";
import type { FormState } from "@/lib/form-state";

const schema = z
  .object({
    current: z.string().min(1, "Podaj obecne hasło."),
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Hasło musi mieć co najmniej ${MIN_PASSWORD_LENGTH} znaków.`)
      .max(200),
    password2: z.string(),
  })
  .refine((d) => d.password === d.password2, {
    path: ["password2"],
    message: "Hasła nie są takie same.",
  })
  .refine((d) => d.password !== d.current, {
    path: ["password"],
    message: "Nowe hasło musi być inne niż obecne.",
  });

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const me = await requireSignedIn();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors };
  }
  const user = await db.user.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await verifyPassword(parsed.data.current, user.passwordHash))) {
    return { fieldErrors: { current: "Obecne hasło jest nieprawidłowe." } };
  }
  await db.user.update({
    where: { id: me.id },
    data: {
      passwordHash: await hashPassword(parsed.data.password),
      mustChangePassword: false,
      // wylogowuje inne urządzenia
      sessionVersion: { increment: 1 },
    },
  });
  // Nowa sesja dla tego urządzenia (stara ma już nieaktualny sessionVersion).
  await signIn("credentials", {
    email: user.email,
    password: parsed.data.password,
    redirect: false,
  });
  redirect("/konto?zmieniono=1");
}
