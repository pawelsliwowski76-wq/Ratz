import { InstallApp } from "@/components/pwa";
import { requireSignedIn } from "@/lib/dal";
import { ChangePasswordForm } from "./change-password-form";

export const metadata = { title: "Konto · RATZ" };

export default async function AccountPage({ searchParams }: PageProps<"/konto">) {
  const user = await requireSignedIn();
  const sp = await searchParams;
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">
      <h1 className="text-2xl font-bold">Twoje konto</h1>
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-base">
        <dt className="text-muted">Nazwa</dt>
        <dd>{user.displayName}</dd>
        <dt className="text-muted">E-mail</dt>
        <dd className="break-all">{user.email}</dd>
        <dt className="text-muted">Rola</dt>
        <dd>{user.role === "ADMIN" ? "Administrator" : "Użytkownik"}</dd>
      </dl>
      {user.mustChangePassword && (
        <p className="mt-6 rounded-lg border border-accent p-3 text-base" role="alert">
          Administrator zresetował Twoje hasło. Ustaw teraz własne, żeby korzystać z aplikacji.
        </p>
      )}
      {sp.zmieniono && (
        <p className="mt-6 rounded-lg border border-ok p-3 text-base text-ok" role="status">
          Hasło zostało zmienione.
        </p>
      )}
      <ChangePasswordForm />
      <InstallApp />
    </main>
  );
}
