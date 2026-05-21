import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { LeadDetail } from "@/components/dashboard/lead-detail"
import type { Lead, Message, Profile } from "@/lib/types"

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: lead } = await supabase.from("leads").select("*").eq("id", id).single()
  if (!lead) notFound()

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("lead_id", id)
    .order("created_at", { ascending: false })

  const { data: profile } = await supabase.from("profiles").select("*").single()

  return (
    <LeadDetail
      lead={lead as Lead}
      messages={(messages ?? []) as Message[]}
      profile={profile as Profile | null}
    />
  )
}
