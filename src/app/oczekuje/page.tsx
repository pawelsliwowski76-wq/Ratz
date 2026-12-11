import { redirect } from "next/navigation";
import { Hourglass } from "lucide-react";
import { requireSignedIn } from "@/lib/dal";

export const metadata = { title: "Oczekiwanie na akceptację · RATZ" };

export default async function PendingPage() {
  const user = await requireSignedIn();
  if (user.isApproved) redirect("/");
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-10 text-center">
      <Hourglass className="mx-auto size-12 text-accent" aria-hidden />
      <h1 className="mt-4 text-2xl font-bold">Konto czeka na akceptację</h1>
      <p className="mt-3 text-muted">
        Cześć {user.displayName}! Administrator musi zatwierdzić Twoje konto. Daj znać
        komuś z ekipy, a potem odśwież tę stronę.
      </p>
    </main>
  );
}
