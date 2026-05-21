import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import type { Message } from "@/lib/types"

type MessageWithLead = Message & {
  leads: { id: string; full_name: string | null; company: string | null; email: string | null } | null
}

export default async function MessagesPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from("messages")
    .select("*, leads(id, full_name, company, email)")
    .order("created_at", { ascending: false })

  const messages = (data ?? []) as MessageWithLead[]

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
        <p className="text-sm text-muted-foreground mt-1">
          All AI-generated drafts across your leads.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="border border-dashed border-border rounded-lg p-16 text-center bg-card">
          <h3 className="font-medium mb-1">No messages yet</h3>
          <p className="text-sm text-muted-foreground">
            Generate your first draft from a lead detail page.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className="border border-border rounded-lg bg-card p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <div className="font-medium text-sm">{m.subject || "(no subject)"}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    To{" "}
                    {m.leads ? (
                      <Link
                        href={`/dashboard/leads/${m.leads.id}`}
                        className="text-foreground hover:underline underline-offset-4"
                      >
                        {m.leads.full_name || m.leads.email || "lead"}
                      </Link>
                    ) : (
                      "—"
                    )}
                    {m.leads?.company && ` · ${m.leads.company}`}
                  </div>
                </div>
                <span className="text-xs text-muted-foreground font-mono shrink-0">
                  {m.model ?? ""}
                </span>
              </div>
              <pre className="text-sm whitespace-pre-wrap font-sans text-muted-foreground leading-relaxed">
                {m.body}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
