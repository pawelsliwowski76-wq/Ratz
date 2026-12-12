import Image from "next/image";
import Link from "next/link";
import { ListChecks, LogOut, Shield, Trophy, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/dal";
import { logout } from "@/app/(auth)/actions";

/** Nagłówek — tylko dla zalogowanych; na stronach logowania nic nie renderuje. */
export async function AppHeader() {
  const user = await getCurrentUser();
  if (!user) return null;
  const linkClass = "flex min-h-11 items-center gap-1 rounded-lg px-2 text-base hover:bg-surface-2";
  return (
    <header className="border-b border-line bg-surface">
      <nav className="mx-auto flex w-full max-w-3xl items-center gap-1 px-3 py-1">
        <Link href="/" className="mr-auto flex min-h-11 items-center gap-2 font-bold">
          <Image src="/logo.png" alt="" width={36} height={36} preload className="size-9" />
          <span>RATZ</span>
        </Link>
        {user.isApproved && (
          <Link href="/wyniki" className={linkClass}>
            <ListChecks className="size-5 text-accent" aria-hidden />
            <span className="max-sm:sr-only">Wyniki</span>
          </Link>
        )}
        {user.isApproved && (
          <Link href="/ranking" className={linkClass}>
            <Trophy className="size-5 text-accent" aria-hidden />
            <span className="max-sm:sr-only">Ranking</span>
          </Link>
        )}
        {user.isApproved && user.role === "ADMIN" && (
          <Link href="/admin" className={linkClass}>
            <Shield className="size-5 text-accent" aria-hidden />
            <span className="max-sm:sr-only">Admin</span>
          </Link>
        )}
        <Link href="/konto" className={linkClass}>
          <UserRound className="size-5 text-accent" aria-hidden />
          <span className="max-w-32 truncate max-sm:sr-only">{user.displayName}</span>
        </Link>
        <form action={logout}>
          <button type="submit" className={linkClass} aria-label="Wyloguj">
            <LogOut className="size-5" aria-hidden />
            <span className="max-sm:sr-only">Wyloguj</span>
          </button>
        </form>
      </nav>
    </header>
  );
}
