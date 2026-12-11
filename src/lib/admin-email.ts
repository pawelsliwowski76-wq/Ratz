export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Czy e-mail to właściciel serwera z ADMIN_EMAIL (automatyczny admin). */
export function isAdminEmail(email: string): boolean {
  const admin = normalizeEmail(process.env.ADMIN_EMAIL ?? "");
  return admin !== "" && normalizeEmail(email) === admin;
}
