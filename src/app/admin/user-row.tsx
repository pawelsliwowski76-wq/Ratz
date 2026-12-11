"use client";

import { useState, useTransition } from "react";
import {
  approveUser,
  blockUser,
  deleteUser,
  resetPassword,
  setRole,
  type UserActionResult,
} from "./actions";

export type AdminUserView = {
  id: string;
  email: string;
  displayName: string;
  role: "USER" | "ADMIN";
  isApproved: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  results: number;
  /** własne konto albo właściciel serwera — bez akcji */
  locked: boolean;
};

export function UserRow({ user }: { user: AdminUserView }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<UserActionResult>({});

  function run(action: () => Promise<UserActionResult>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    startTransition(async () => setResult(await action()));
  }

  const btn =
    "min-h-11 rounded-lg border border-line bg-surface-2 px-3 py-2 text-base disabled:opacity-50";
  const name = user.displayName;

  return (
    <li className="rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="text-lg font-semibold">{name}</span>
        {user.role === "ADMIN" && <span className="text-sm text-accent">ADMIN</span>}
        {user.mustChangePassword && <span className="text-sm text-muted">hasło tymczasowe</span>}
      </div>
      <p className="break-all text-base text-muted">{user.email}</p>
      <p className="text-sm text-muted">
        Od {user.createdAt} · wyników: {user.results}
      </p>

      {!user.locked && (
        <div className="mt-3 flex flex-wrap gap-2">
          {!user.isApproved ? (
            <>
              <button className={`${btn} border-ok text-ok`} disabled={pending}
                onClick={() => run(() => approveUser(user.id))}>
                Akceptuj
              </button>
              {user.results === 0 && (
                <button className={`${btn} border-danger text-danger`} disabled={pending}
                  onClick={() => run(() => deleteUser(user.id), `Usunąć konto ${name}?`)}>
                  Usuń
                </button>
              )}
            </>
          ) : (
            <>
              <button className={btn} disabled={pending}
                onClick={() =>
                  run(
                    () => setRole(user.id, user.role === "ADMIN" ? "USER" : "ADMIN"),
                    user.role === "ADMIN" ? `Odebrać ${name} prawa admina?` : `Nadać ${name} prawa admina?`,
                  )
                }>
                {user.role === "ADMIN" ? "Odbierz admina" : "Nadaj admina"}
              </button>
              <button className={btn} disabled={pending}
                onClick={() =>
                  run(() => resetPassword(user.id),
                    `Zresetować hasło ${name}? Dostaniesz hasło tymczasowe do przekazania.`)
                }>
                Resetuj hasło
              </button>
              <button className={`${btn} border-danger text-danger`} disabled={pending}
                onClick={() =>
                  run(() => blockUser(user.id),
                    `Zablokować ${name}? Zostanie wylogowany, wyniki zostaną zachowane.`)
                }>
                Zablokuj
              </button>
            </>
          )}
        </div>
      )}

      {result.error && <p className="mt-3 text-base text-danger" role="alert">{result.error}</p>}
      {result.tempPassword && (
        <div className="mt-3 rounded-lg border border-accent p-3" role="status">
          <p className="text-base">Hasło tymczasowe dla {result.userName} (pokazane tylko raz):</p>
          <p className="mt-1 select-all font-mono text-2xl tracking-wider text-accent">
            {result.tempPassword}
          </p>
          <p className="mt-1 text-sm text-muted">Przy logowaniu zostanie poproszony o ustawienie własnego.</p>
        </div>
      )}
    </li>
  );
}
