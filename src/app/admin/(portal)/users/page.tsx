import { ActionButton } from "@/components/admin/ActionButton";
import s from "@/components/admin/admin.module.css";
import { NewUserForm, RoleSelect } from "@/components/admin/UserForms";
import { Badge, Empty, PageHead } from "@/components/admin/ui";
import { formatDate, timeAgo } from "@/lib/format";
import { currentUser } from "@/server/auth/session";
import { listUsers } from "@/server/services/users";
import { setUserAccess } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team & users" };

export default async function UsersPage() {
  const me = await currentUser();
  if (me?.role !== "admin") {
    return (
      <>
        <PageHead title="Team & users" />
        <section className={s.card}>
          <Empty>Only administrators can manage users.</Empty>
        </section>
      </>
    );
  }
  const users = await listUsers();
  return (
    <>
      <PageHead title="Team & users" subtitle="Give staff access, change roles, or disable accounts. Disabled users are signed out immediately." />
      <div className={s.grid}>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Add a team member</h2>
          </div>
          <NewUserForm />
        </section>
        <section className={s.card}>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Last sign-in</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const self = u.id === me.id;
                  return (
                    <tr key={u.id}>
                      <td>
                        {u.name} {self && <Badge tone="brand">You</Badge>}
                        <div className={`${s.muted} ${s.small}`}>{u.email}</div>
                      </td>
                      <td>
                        <RoleSelect userId={u.id} role={u.role} disabled={self} />
                      </td>
                      <td>{u.disabled ? <Badge tone="bad">Disabled</Badge> : <Badge tone="good">Active</Badge>}</td>
                      <td className={s.muted}>{formatDate(u.createdAt)}</td>
                      <td className={s.muted}>{u.lastLoginAt ? timeAgo(u.lastLoginAt) : "—"}</td>
                      <td>
                        {!self && (
                          <ActionButton
                            tone={u.disabled ? "primary" : "danger"}
                            confirmText={u.disabled ? undefined : `Disable ${u.email}? They will be signed out.`}
                            action={setUserAccess.bind(null, u.id, { disabled: !u.disabled })}
                          >
                            {u.disabled ? "Enable" : "Disable"}
                          </ActionButton>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
