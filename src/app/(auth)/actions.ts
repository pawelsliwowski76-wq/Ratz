"use server";

import { AuthError } from "next-auth";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { isAdminEmail, normalizeEmail } from "@/lib/admin-email";
import { hashPassword, MIN_PASSWORD_LENGTH } from "@/lib/password";
import { clearLoginFailures, isLoginBlocked, recordLoginFailure } from "@/lib/rate-limit";
import { isDisplayNameTaken } from "@/lib/users";
import { formValues, type FormState } from "@/lib/form-state";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  const values = formValues(formData, ["password"]);
  if (!email || !formData.get("password")) {
    return { error: "Podaj e-mail i hasło.", values };
  }
  if (isLoginBlocked(email)) {
    return { error: "Za dużo nieudanych prób. Spróbuj ponownie za 15 minut.", values };
  }
  try {
    await signIn("credentials", {
      email,
      password: String(formData.get("password")),
      redirectTo: "/",
    });
  } catch (e) {
    if (e instanceof AuthError) {
      recordLoginFailure(email);
      return { error: "Nieprawidłowy e-mail lub hasło.", values };
    }
    clearLoginFailures(email);
    throw e; // przekierowanie po udanym logowaniu
  }
  return {};
}

const registerSchema = z
  .object({
    email: z.email("Podaj poprawny adres e-mail.").transform(normalizeEmail),
    displayName: z
      .string()
      .trim()
      .min(2, "Nazwa musi mieć co najmniej 2 znaki.")
      .max(40, "Nazwa może mieć najwyżej 40 znaków."),
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Hasło musi mieć co najmniej ${MIN_PASSWORD_LENGTH} znaków.`)
      .max(200),
    password2: z.string(),
  })
  .refine((d) => d.password === d.password2, {
    path: ["password2"],
    message: "Hasła nie są takie same.",
  });

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData, ["password", "password2"]);
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { fieldErrors, values };
  }
  const { email, displayName, password } = parsed.data;

  if (await db.user.findUnique({ where: { email } })) {
    return { fieldErrors: { email: "Konto z tym adresem już istnieje." }, values };
  }
  if (await isDisplayNameTaken(displayName)) {
    return { fieldErrors: { displayName: "Ta nazwa jest już zajęta." }, values };
  }

  const admin = isAdminEmail(email);
  await db.user.create({
    data: {
      email,
      displayName,
      passwordHash: await hashPassword(password),
      role: admin ? "ADMIN" : "USER",
      isApproved: admin,
    },
  });

  await signIn("credentials", { email, password, redirectTo: "/" });
  return {};
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
