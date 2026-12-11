"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Field, FormAlert, SubmitButton, inputClass } from "@/components/form";
import { register } from "../actions";

export function RegisterForm() {
  const [state, action] = useActionState(register, {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Rejestracja</h2>
      <p className="text-base text-muted">
        Po rejestracji konto musi zaakceptować administrator.
      </p>
      <FormAlert error={state.error} />
      <Field label="E-mail" name="email" error={fe.email}>
        <input id="email" name="email" type="email" autoComplete="email" inputMode="email"
          required defaultValue={state.values?.email} className={inputClass} />
      </Field>
      <Field label="Nazwa (widoczna w rankingu)" name="displayName" error={fe.displayName}>
        <input id="displayName" name="displayName" autoComplete="nickname" required
          maxLength={40} defaultValue={state.values?.displayName} className={inputClass} />
      </Field>
      <Field label="Hasło" name="password" error={fe.password} hint="Co najmniej 8 znaków.">
        <input id="password" name="password" type="password" autoComplete="new-password"
          required className={inputClass} />
      </Field>
      <Field label="Powtórz hasło" name="password2" error={fe.password2}>
        <input id="password2" name="password2" type="password" autoComplete="new-password"
          required className={inputClass} />
      </Field>
      <SubmitButton pendingText="Tworzenie konta…">Utwórz konto</SubmitButton>
      <p className="text-base text-muted">
        Masz już konto?{" "}
        <Link href="/login" className="text-accent underline">Zaloguj się</Link>
      </p>
    </form>
  );
}
