"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormAlert, SubmitButton, inputClass } from "@/components/form";
import { login } from "../actions";

export function LoginForm() {
  const [state, action] = useActionState(login, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Logowanie</h2>
      <FormAlert error={state.error} />
      <Field label="E-mail" name="email">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={state.values?.email}
          className={inputClass}
        />
      </Field>
      <Field label="Hasło" name="password">
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </Field>
      <SubmitButton pendingText="Logowanie…">Zaloguj</SubmitButton>
      <p className="text-base text-muted">
        Nie masz konta?{" "}
        <Link href="/rejestracja" className="text-accent underline">
          Zarejestruj się
        </Link>
      </p>
      <p className="text-sm text-muted">Nie pamiętasz hasła? Poproś admina o reset.</p>
    </form>
  );
}
