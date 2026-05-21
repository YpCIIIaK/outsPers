import { createClient } from "@/lib/supabase/server"
import { generateText, Output } from "ai"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import { z } from "zod"

export const maxDuration = 60

// Strip HTML tags and collapse whitespace
function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { leadId } = await req.json().catch(() => ({ leadId: undefined }))
  if (!leadId) {
    return Response.json({ error: "Missing leadId" }, { status: 400 })
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile?.openrouter_api_key) {
    return Response.json(
      { error: "OpenRouter API key is not set. Add it in Settings." },
      { status: 400 },
    )
  }

  const { data: lead } = await supabase
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .single()

  if (!lead?.website) {
    return Response.json({ error: "Lead has no website" }, { status: 400 })
  }

  const url = lead.website.startsWith("http") ? lead.website : `https://${lead.website}`

  let pageText = ""
  try {
    const res = await fetch(url, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (compatible; LeadHunterBot/1.0; +https://leadhunter.app)",
      },
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) {
      return Response.json(
        { error: `Failed to fetch website (${res.status})` },
        { status: 400 },
      )
    }
    const html = await res.text()
    pageText = stripHtml(html).slice(0, 8000)
  } catch (e) {
    return Response.json(
      { error: `Could not load website: ${(e as Error).message}` },
      { status: 400 },
    )
  }

  const openrouter = createOpenAICompatible({
    name: "openrouter",
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: profile.openrouter_api_key,
    headers: {
      "HTTP-Referer": "https://leadhunter.app",
      "X-Title": "LeadHunter",
    },
  })

  try {
    const { experimental_output } = await generateText({
      model: openrouter(profile.preferred_model ?? "openai/gpt-4o-mini"),
      system:
        "Extract structured info about a company from raw website text. Be concise. If something is unclear, return null.",
      prompt: `Website URL: ${url}\n\nWebsite text (truncated):\n${pageText}`,
      experimental_output: Output.object({
        schema: z.object({
          company_summary: z.string().nullable(),
          target_customer: z.string().nullable(),
          key_products: z.array(z.string()),
          pain_points: z.array(z.string()),
          tone_signals: z.string().nullable(),
        }),
      }),
    })

    const enrichment = experimental_output

    const { error: updateError } = await supabase
      .from("leads")
      .update({
        enrichment,
        status: lead.status === "new" ? "enriched" : lead.status,
        company:
          lead.company ??
          (enrichment.company_summary ? extractFirstName(url) : null),
      })
      .eq("id", leadId)

    if (updateError) {
      return Response.json({ error: updateError.message }, { status: 500 })
    }

    return Response.json({ ok: true, enrichment })
  } catch (e) {
    return Response.json(
      { error: (e as Error).message ?? "Enrichment failed" },
      { status: 500 },
    )
  }
}

function extractFirstName(url: string): string | null {
  try {
    const u = new URL(url)
    return u.hostname.replace(/^www\./, "").split(".")[0] ?? null
  } catch {
    return null
  }
}
