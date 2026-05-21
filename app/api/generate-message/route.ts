import { createClient } from "@/lib/supabase/server"
import { generateText, Output } from "ai"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import { z } from "zod"

export const maxDuration = 60

export async function POST(req: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const leadId = body?.leadId as string | undefined
  const tone = (body?.tone as string | undefined) ?? "professional"
  const goal = (body?.goal as string | undefined) ?? "Book a 15-minute intro call"
  const modelId = (body?.model as string | undefined) ?? "openai/gpt-4o-mini"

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
  if (!lead) {
    return Response.json({ error: "Lead not found" }, { status: 404 })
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

  const senderBlock = [
    profile.sender_name && `Name: ${profile.sender_name}`,
    profile.sender_role && `Role: ${profile.sender_role}`,
    profile.sender_company && `Company: ${profile.sender_company}`,
    profile.sender_value_prop && `Value proposition: ${profile.sender_value_prop}`,
  ]
    .filter(Boolean)
    .join("\n")

  const leadBlock = [
    lead.full_name && `Name: ${lead.full_name}`,
    lead.role && `Role: ${lead.role}`,
    lead.company && `Company: ${lead.company}`,
    lead.website && `Website: ${lead.website}`,
    lead.notes && `Notes: ${lead.notes}`,
    lead.enrichment && `Company context (auto-extracted): ${JSON.stringify(lead.enrichment)}`,
  ]
    .filter(Boolean)
    .join("\n")

  const system = `You write short, personalized cold outreach emails that get replies.

Rules:
- 80-130 words max in the body.
- Tone: ${tone}.
- Open with a specific personalized hook tied to their company or role (NOT a generic compliment).
- Be honest, no pushy sales language.
- One clear call to action aligned with the goal.
- Plain text only, no markdown, no signatures (the user adds those later).
- Do not invent facts. If you lack info, keep the hook generic-but-relevant rather than fabricating.`

  const prompt = `SENDER:
${senderBlock || "(no sender info provided)"}

LEAD:
${leadBlock || "(no lead info provided)"}

GOAL: ${goal}

Write the email now.`

  try {
    const { experimental_output } = await generateText({
      model: openrouter(modelId),
      system,
      prompt,
      experimental_output: Output.object({
        schema: z.object({
          subject: z.string().describe("Short, lowercase, curiosity-driven subject line"),
          body: z.string().describe("The full email body"),
        }),
      }),
    })

    return Response.json({
      subject: experimental_output.subject,
      body: experimental_output.body,
      model: modelId,
    })
  } catch (e) {
    console.log("[v0] generation error:", e)
    return Response.json(
      { error: (e as Error).message ?? "Generation failed" },
      { status: 500 },
    )
  }
}
