import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/dal";
import { isAdminEmail } from "@/lib/admin-email";
import { UserRow, type AdminUserView } from "./user-row";

export const metadata = { title: "Użytkownicy · Admin · RATZ" };

export default async function AdminUsersPage() {
  const me = await requireAdmin();
  const users = await db.user.findMany({
    orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      isApproved: true,
      mustChangePassword: true,
      createdAt: true,
      _count: { select: { results: true } },
    },
  });
  const view: AdminUserView[] = users.map((u) => ({
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    role: u.role,
    isApproved: u.isApproved,
    mustChangePassword: u.mustChangePassword,
    createdAt: u.createdAt.toLocaleDateString("pl-PL"),
    results: u._count.results,
    locked: u.id === me.id || isAdminEmail(u.email),
  }));
  const pending = view.filter((u) => !u.isApproved);
  const approved = view.filter((u) => u.isApproved);

  return (
    <div className="flex flex-col gap-8">
      <section>
        <h2 className="text-xl font-semibold">
          Oczekujące / zablokowane <span className="text-muted">({pending.length})</span>
        </h2>
        {pending.length === 0 ? (
          <p className="mt-2 text-muted">Brak kont do akceptacji.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-3">
            {pending.map((u) => <UserRow key={u.id} user={u} />)}
          </ul>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold">
          Aktywni <span className="text-muted">({approved.length})</span>
        </h2>
        <ul className="mt-3 flex flex-col gap-3">
          {approved.map((u) => <UserRow key={u.id} user={u} />)}
        </ul>
      </section>
    </div>
  );
}
