export type Lead = {
  id: string
  user_id: string
  campaign_id: string | null
  full_name: string | null
  email: string | null
  company: string | null
  role: string | null
  website: string | null
  linkedin: string | null
  enrichment: Record<string, unknown> | null
  status: string
  notes: string | null
  created_at: string
  updated_at: string
}

export type Message = {
  id: string
  user_id: string
  lead_id: string
  subject: string | null
  body: string
  model: string | null
  status: string
  created_at: string
}

export type Profile = {
  id: string
  full_name: string | null
  sender_name: string | null
  sender_company: string | null
  sender_role: string | null
  sender_value_prop: string | null
  openrouter_api_key: string | null
  preferred_model: string | null
  created_at: string
  updated_at: string
}

export type Campaign = {
  id: string
  user_id: string
  name: string
  goal: string | null
  tone: string | null
  created_at: string
}
