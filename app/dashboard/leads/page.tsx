import { createClient } from "@/lib/supabase/server"
import { LeadsTable } from "@/components/dashboard/leads-table"
import { AddLeadDialog } from "@/components/dashboard/add-lead-dialog"
import { ImportCsvDialog } from "@/components/dashboard/import-csv-dialog"

export default async function LeadsPage() {
  const supabase = await createClient()
  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage prospects and generate personalized messages.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ImportCsvDialog />
          <AddLeadDialog />
        </div>
      </div>

      <LeadsTable leads={leads ?? []} />
    </div>
  )
}
