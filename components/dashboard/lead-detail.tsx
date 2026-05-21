"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import type { Lead, Message, Profile } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ArrowLeft, Sparkles, Trash2, Globe, Mail, Linkedin, Loader2, Copy } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

type Props = { lead: Lead; messages: Message[]; profile: Profile | null }

export function LeadDetail({ lead, messages, profile }: Props) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [generating, setGenerating] = useState(false)
  const [tone, setTone] = useState("professional")
  const [goal, setGoal] = useState("Book a 15-minute intro call")
  const [draft, setDraft] = useState<{ subject: string; body: string } | null>(null)
  const [model, setModel] = useState(profile?.preferred_model ?? "openai/gpt-4o-mini")
  const [enriching, setEnriching] = useState(false)

  const hasApiKey = !!profile?.openrouter_api_key

  const handleEnrich = async () => {
    if (!lead.website) {
      toast.error("Add a website first")
      return
    }
    setEnriching(true)
    try {
      const res = await fetch("/api/enrich", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ leadId: lead.id }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? "Enrichment failed")
      toast.success("Lead enriched")
      router.refresh()
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setEnriching(false)
    }
  }

  const handleGenerate = async () => {
    if (!hasApiKey) {
      toast.error("Add your OpenRouter API key in Settings")
      return
    }
    setGenerating(true)
    setDraft(null)
    try {
      const res = await fetch("/api/generate-message", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ leadId: lead.id, tone, goal, model }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? "Generation failed")
      setDraft({ subject: json.subject, body: json.body })
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setGenerating(false)
    }
  }

  const handleSaveDraft = async () => {
    if (!draft) return
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return
    const { error } = await supabase.from("messages").insert({
      user_id: user.id,
      lead_id: lead.id,
      subject: draft.subject,
      body: draft.body,
      model,
      status: "approved",
    })
    if (error) {
      toast.error(error.message)
      return
    }
    await supabase.from("leads").update({ status: "drafted" }).eq("id", lead.id)
    toast.success("Draft saved")
    setDraft(null)
    router.refresh()
  }

  const handleDelete = () => {
    startTransition(async () => {
      const supabase = createClient()
      const { error } = await supabase.from("leads").delete().eq("id", lead.id)
      if (error) {
        toast.error(error.message)
        return
      }
      toast.success("Lead deleted")
      router.push("/dashboard/leads")
    })
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <Link
        href="/dashboard/leads"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="size-4" /> Back to leads
      </Link>

      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {lead.full_name || "Unnamed lead"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {[lead.role, lead.company].filter(Boolean).join(" · ") || "—"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleDelete}>
          <Trash2 className="size-4" /> Delete
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-3">
          <InfoBlock label="Email" value={lead.email} icon={<Mail className="size-3.5" />} />
          <InfoBlock
            label="Website"
            value={lead.website}
            icon={<Globe className="size-3.5" />}
            link
          />
          <InfoBlock
            label="LinkedIn"
            value={lead.linkedin}
            icon={<Linkedin className="size-3.5" />}
            link
          />
          {lead.notes && (
            <div className="border border-border rounded-lg p-4 bg-card">
              <div className="text-xs text-muted-foreground mb-1">Notes</div>
              <div className="text-sm leading-relaxed whitespace-pre-wrap">{lead.notes}</div>
            </div>
          )}

          {lead.website && (
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleEnrich}
              disabled={enriching}
            >
              {enriching ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {lead.enrichment ? "Re-enrich from website" : "Enrich from website"}
            </Button>
          )}

          {lead.enrichment && (
            <div className="border border-border rounded-lg p-4 bg-card">
              <div className="text-xs text-muted-foreground mb-2">AI enrichment</div>
              <pre className="text-xs whitespace-pre-wrap font-mono text-muted-foreground">
                {JSON.stringify(lead.enrichment, null, 2)}
              </pre>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="border border-border rounded-lg bg-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-medium">Generate personalized message</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Powered by your OpenRouter key
                </p>
              </div>
            </div>

            {!hasApiKey && (
              <div className="text-sm border border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-400 rounded-md px-3 py-2 mb-4">
                Add your OpenRouter API key in{" "}
                <Link href="/dashboard/settings" className="underline underline-offset-4">
                  Settings
                </Link>{" "}
                to start generating.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <div className="grid gap-1.5 sm:col-span-2">
                <Label className="text-xs">Goal</Label>
                <Input value={goal} onChange={(e) => setGoal(e.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label className="text-xs">Tone</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="friendly">Friendly</SelectItem>
                    <SelectItem value="direct">Direct</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-1.5 mb-4">
              <Label className="text-xs">Model</Label>
              <ModelPicker value={model} onChange={setModel} />
            </div>

            <Button onClick={handleGenerate} disabled={generating || !hasApiKey} className="w-full">
              {generating ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles className="size-4" /> Generate draft
                </>
              )}
            </Button>

            {draft && (
              <div className="mt-5 space-y-3 border-t border-border pt-5">
                <div className="grid gap-1.5">
                  <Label className="text-xs">Subject</Label>
                  <Input
                    value={draft.subject}
                    onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label className="text-xs">Body</Label>
                  <Textarea
                    value={draft.body}
                    onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                    rows={10}
                    className="font-sans text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={handleSaveDraft}>Save draft</Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(`${draft.subject}\n\n${draft.body}`)
                      toast.success("Copied")
                    }}
                  >
                    <Copy className="size-4" /> Copy
                  </Button>
                  <Button variant="ghost" onClick={() => setDraft(null)}>
                    Discard
                  </Button>
                </div>
              </div>
            )}
          </div>

          {messages.length > 0 && (
            <div className="border border-border rounded-lg bg-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h2 className="font-medium">Saved drafts</h2>
              </div>
              <div className="divide-y divide-border">
                {messages.map((m) => (
                  <div key={m.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="font-medium text-sm">{m.subject || "(no subject)"}</div>
                      <span className="text-xs text-muted-foreground font-mono">
                        {m.model ?? ""}
                      </span>
                    </div>
                    <pre className="text-sm whitespace-pre-wrap font-sans text-muted-foreground leading-relaxed">
                      {m.body}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function InfoBlock({
  label,
  value,
  icon,
  link,
}: {
  label: string
  value: string | null
  icon: React.ReactNode
  link?: boolean
}) {
  if (!value) return null
  return (
    <div className="border border-border rounded-lg p-3 bg-card">
      <div className="text-xs text-muted-foreground flex items-center gap-1.5 mb-1">
        {icon} {label}
      </div>
      {link ? (
        <a
          href={value.startsWith("http") ? value : `https://${value}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm break-all hover:underline underline-offset-4"
        >
          {value}
        </a>
      ) : (
        <div className="text-sm break-all font-mono">{value}</div>
      )}
    </div>
  )
}

function ModelPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const popular = [
    { id: "openai/gpt-4o-mini", label: "GPT-4o mini (fast & cheap)" },
    { id: "openai/gpt-4o", label: "GPT-4o" },
    { id: "anthropic/claude-3.5-sonnet", label: "Claude 3.5 Sonnet" },
    { id: "anthropic/claude-3-haiku", label: "Claude 3 Haiku" },
    { id: "google/gemini-pro-1.5", label: "Gemini Pro 1.5" },
    { id: "meta-llama/llama-3.1-70b-instruct", label: "Llama 3.1 70B" },
    { id: "mistralai/mistral-large", label: "Mistral Large" },
  ]
  const isCustom = !popular.some((p) => p.id === value)
  return (
    <div className="grid gap-2">
      <Select value={isCustom ? "__custom" : value} onValueChange={(v) => v !== "__custom" && onChange(v)}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {popular.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.label}
            </SelectItem>
          ))}
          <SelectItem value="__custom">Custom model ID...</SelectItem>
        </SelectContent>
      </Select>
      {isCustom && (
        <Input
          placeholder="provider/model-name"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="font-mono text-xs"
        />
      )}
    </div>
  )
}
