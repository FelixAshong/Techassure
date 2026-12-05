import Link from "next/link";
import { ActionButton } from "@/components/admin/ActionButton";
import s from "@/components/admin/admin.module.css";
import { Badge, Empty, PageHead } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { listMessages } from "@/server/services/messages";
import { markMessage } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Messages" };

type Props = { searchParams: Promise<{ tab?: string }> };

export default async function MessagesPage({ searchParams }: Props) {
  const tab = (await searchParams).tab === "outbox" ? "outbox" : "inbox";
  const { messages, outbox } = await listMessages();

  return (
    <>
      <PageHead title="Messages" subtitle="Contact-form enquiries, and every SMS/email the system has sent to customers." />
      <div className={s.tabs}>
        <Link href="/admin/messages" className={`${s.tab} ${tab === "inbox" ? s.tabActive : ""}`}>
          Inbox ({messages.filter((m) => m.status === "new").length} new)
        </Link>
        <Link href="/admin/messages?tab=outbox" className={`${s.tab} ${tab === "outbox" ? s.tabActive : ""}`}>
          Notifications sent ({outbox.length})
        </Link>
      </div>

      {tab === "inbox" ? (
        messages.length === 0 ? (
          <section className={s.card}>
            <Empty>No messages yet. They arrive from the Contact page.</Empty>
          </section>
        ) : (
          <div className={s.grid}>
            {messages.map((m) => (
              <section key={m.id} className={s.card}>
                <div className={s.cardHead}>
                  <h2>
                    {m.name} · {m.topic}
                  </h2>
                  {m.status === "new" ? <Badge tone="warn">New</Badge> : <Badge tone="good">Handled</Badge>}
                </div>
                <p style={{ whiteSpace: "pre-wrap", marginBottom: 12 }}>{m.message}</p>
                <div className={s.actions}>
                  {m.phone && (
                    <>
                      <a className={`${s.btn} ${s.btnSm}`} href={`tel:${m.phone}`}>Call {m.phone}</a>
                      <a className={`${s.btn} ${s.btnSm}`} href={`https://wa.me/${m.phone.replace(/^0/, "233").replace(/^\+/, "")}`} target="_blank" rel="noopener noreferrer">
                        WhatsApp
                      </a>
                    </>
                  )}
                  {m.email && <a className={`${s.btn} ${s.btnSm}`} href={`mailto:${m.email}`}>Email</a>}
                  <ActionButton tone={m.status === "new" ? "primary" : undefined} action={markMessage.bind(null, m.id, m.status === "new" ? "handled" : "new")}>
                    {m.status === "new" ? "Mark handled" : "Reopen"}
                  </ActionButton>
                  <span className={`${s.muted} ${s.small}`}>{formatDateTime(m.createdAt)}</span>
                </div>
              </section>
            ))}
          </div>
        )
      ) : (
        <section className={s.card}>
          <p className={`${s.muted} ${s.small}`} style={{ marginBottom: 12 }}>
            Mock delivery: messages are recorded here and in the server log. They will be sent for real once an SMS/email provider is connected.
          </p>
          {outbox.length === 0 ? (
            <Empty>Nothing sent yet.</Empty>
          ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Channel</th>
                    <th>To</th>
                    <th>Type</th>
                    <th>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {outbox.map((o) => (
                    <tr key={o.id}>
                      <td className={`${s.muted} ${s.small}`}>{formatDateTime(o.createdAt)}</td>
                      <td>{o.channel.toUpperCase()}</td>
                      <td className={s.small}>{o.to}</td>
                      <td>
                        <code>{o.template}</code>
                      </td>
                      <td className={s.small}>{o.template === "auth.reset" ? "Password reset link (hidden)" : o.body}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
}
