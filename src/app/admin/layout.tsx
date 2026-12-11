import Link from "next/link";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  const tab = "rounded-lg border border-line px-4 py-2 text-base hover:border-accent";
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
      <h1 className="text-2xl font-bold">Panel administratora</h1>
      <nav className="mt-4 flex gap-2">
        <Link href="/admin" className={tab}>Użytkownicy</Link>
        <Link href="/admin/drille" className={tab}>Drille</Link>
      </nav>
      <div className="mt-6">{children}</div>
    </main>
  );
}
