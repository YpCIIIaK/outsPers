import { createClient } from "@/lib/supabase/server"
import { Megaphone } from "lucide-react"

export default async function CampaignsPage() {
  const supabase = await createClient()
  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Campaigns</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Group leads under a goal and shared messaging.
        </p>
      </div>

      {(!campaigns || campaigns.length === 0) ? (
        <div className="border border-dashed border-border rounded-lg p-16 text-center bg-card">
          <div className="size-10 rounded-full bg-secondary mx-auto mb-3 flex items-center justify-center">
            <Megaphone className="size-4" />
          </div>
          <h3 className="font-medium mb-1">Campaigns coming soon</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">
            For now, every lead is standalone. Campaign management will let you reuse goals
            and tone across many leads.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {campaigns.map((c) => (
            <div key={c.id} className="border border-border rounded-lg bg-card p-4">
              <div className="font-medium">{c.name}</div>
              <div className="text-sm text-muted-foreground mt-1">{c.goal ?? ""}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
