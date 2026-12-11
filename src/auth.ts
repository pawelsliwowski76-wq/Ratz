import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { BCRYPT_COST } from "@/lib/password";
import { isAdminEmail, normalizeEmail } from "@/lib/admin-email";

let DUMMY_HASH: string | undefined;

/**
 * Auth.js v5 — logowanie e-mailem i hasłem, sesja w JWT.
 * Token przechowuje tylko id użytkownika i sessionVersion. Rola i akceptacja
 * są czytane z bazy przy każdym żądaniu (patrz src/lib/dal.ts).
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/login" },
  // Złe hasło to normalna sytuacja, nie błąd serwera — nie zaśmiecamy nim logów.
  logger: {
    error(error) {
      if (error.name === "CredentialsSignin") return;
      console.error(error);
    },
  },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const email = normalizeEmail(String(credentials?.email ?? ""));
        const password = String(credentials?.password ?? "");
        if (!email || !password) throw new CredentialsSignin();

        const user = await db.user.findUnique({ where: { email } });
        // Porównanie z atrapą, żeby czas odpowiedzi nie zdradzał, czy konto istnieje.
        const hash = user?.passwordHash ?? (DUMMY_HASH ??= await bcrypt.hash("brak-konta", BCRYPT_COST));
        const ok = await bcrypt.compare(password, hash);
        if (!user || !ok) throw new CredentialsSignin();

        // Bootstrap admina: właściciel serwera (ADMIN_EMAIL) zawsze ma pełne prawa.
        if (isAdminEmail(email) && (user.role !== "ADMIN" || !user.isApproved)) {
          await db.user.update({
            where: { id: user.id },
            data: { role: "ADMIN", isApproved: true },
          });
        }
        return { id: user.id, sv: user.sessionVersion };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.sv = (user as { sv?: number }).sv ?? 0;
      }
      return token;
    },
    session({ session, token }) {
      session.userId = token.sub ?? "";
      session.sv = typeof token.sv === "number" ? token.sv : -1;
      return session;
    },
  },
});
