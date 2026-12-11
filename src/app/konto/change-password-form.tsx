"use client";

import { useActionState } from "react";
import { Field, FormAlert, SubmitButton, inputClass } from "@/components/form";
import { changePassword } from "./actions";

export function ChangePasswordForm() {
  const [state, action] = useActionState(changePassword, {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Zmiana hasła</h2>
      <FormAlert error={state.error} />
      <Field label="Obecne hasło" name="current" error={fe.current}>
        <input id="current" name="current" type="password" autoComplete="current-password"
          required className={inputClass} />
      </Field>
      <Field label="Nowe hasło" name="password" error={fe.password} hint="Co najmniej 8 znaków.">
        <input id="password" name="password" type="password" autoComplete="new-password"
          required className={inputClass} />
      </Field>
      <Field label="Powtórz nowe hasło" name="password2" error={fe.password2}>
        <input id="password2" name="password2" type="password" autoComplete="new-password"
          required className={inputClass} />
      </Field>
      <SubmitButton>Zmień hasło</SubmitButton>
    </form>
  );
}
