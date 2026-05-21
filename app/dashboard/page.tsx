import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Users, Mail, Megaphone, ArrowRight } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()
  const [{ count: leadsCount }, { count: messagesCount }, { count: campaignsCount }] =
    await Promise.all([
      supabase.from("leads").select("*", { count: "exact", head: true }),
      supabase.from("messages").select("*", { count: "exact", head: true }),
      supabase.from("campaigns").select("*", { count: "exact", head: true }),
    ])

  const { data: recentLeads } = await supabase
    .from("leads")
    .select("id, full_name, company, status, created_at")
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          A snapshot of your outreach activity.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10">
        <Stat label="Leads" value={leadsCount ?? 0} icon={<Users className="size-4" />} />
        <Stat
          label="Messages"
          value={messagesCount ?? 0}
          icon={<Mail className="size-4" />}
        />
        <Stat
          label="Campaigns"
          value={campaignsCount ?? 0}
          icon={<Megaphone className="size-4" />}
        />
      </div>

      <div className="border border-border rounded-lg bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="font-medium">Recent leads</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Your latest additions</p>
          </div>
          <Link
            href="/dashboard/leads"
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
          >
            View all <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {recentLeads && recentLeads.length > 0 ? (
          <div className="divide-y divide-border">
            {recentLeads.map((lead) => (
              <Link
                key={lead.id}
                href={`/dashboard/leads/${lead.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-secondary/50 transition-colors"
              >
                <div>
                  <div className="text-sm font-medium">
                    {lead.full_name || "Unnamed lead"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {lead.company || "—"}
                  </div>
                </div>
                <StatusBadge status={lead.status} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-muted-foreground mb-4">No leads yet</p>
            <Link
              href="/dashboard/leads"
              className="text-sm text-foreground underline underline-offset-4"
            >
              Add your first lead
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="border border-border rounded-lg p-4 bg-card">
      <div className="flex items-center justify-between text-muted-foreground mb-2">
        <span className="text-xs">{label}</span>
        {icon}
      </div>
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "bg-secondary text-secondary-foreground",
    enriched: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    drafted: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    sent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    replied: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  }
  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full ${map[status] ?? map.new}`}
    >
      {status}
    </span>
  )
}
