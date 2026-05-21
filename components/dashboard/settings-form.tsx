"use client"

import { useState } from "react"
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
import type { Profile } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { ExternalLink, Eye, EyeOff } from "lucide-react"
import Link from "next/link"

const POPULAR_MODELS = [
  "openai/gpt-4o-mini",
  "openai/gpt-4o",
  "anthropic/claude-3.5-sonnet",
  "anthropic/claude-3-haiku",
  "google/gemini-pro-1.5",
  "meta-llama/llama-3.1-70b-instruct",
  "mistralai/mistral-large",
]

export function SettingsForm({ profile }: { profile: Profile | null }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [form, setForm] = useState({
    sender_name: profile?.sender_name ?? "",
    sender_role: profile?.sender_role ?? "",
    sender_company: profile?.sender_company ?? "",
    sender_value_prop: profile?.sender_value_prop ?? "",
    openrouter_api_key: profile?.openrouter_api_key ?? "",
    preferred_model: profile?.preferred_model ?? "openai/gpt-4o-mini",
  })

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setSaving(false)
      return
    }
    const { error } = await supabase
      .from("profiles")
      .update({
        ...form,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)
    setSaving(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success("Settings saved")
    router.refresh()
  }

  const isCustom =
    !!form.preferred_model && !POPULAR_MODELS.includes(form.preferred_model)

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <Section
        title="OpenRouter"
        description="Bring your own key. Free models are available — see openrouter.ai/models."
      >
        <div className="grid gap-1.5">
          <Label htmlFor="key" className="text-xs">
            API key
          </Label>
          <div className="relative">
            <Input
              id="key"
              type={showKey ? "text" : "password"}
              placeholder="sk-or-v1-..."
              value={form.openrouter_api_key}
              onChange={(e) => update("openrouter_api_key", e.target.value)}
              className="font-mono pr-9"
            />
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Toggle visibility"
            >
              {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <Link
            href="https://openrouter.ai/keys"
            target="_blank"
            className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mt-1"
          >
            Get a key at openrouter.ai <ExternalLink className="size-3" />
          </Link>
        </div>

        <div className="grid gap-1.5">
          <Label className="text-xs">Default model</Label>
          <Select
            value={isCustom ? "__custom" : form.preferred_model}
            onValueChange={(v) => v !== "__custom" && update("preferred_model", v)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {POPULAR_MODELS.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
              <SelectItem value="__custom">Custom...</SelectItem>
            </SelectContent>
          </Select>
          {isCustom && (
            <Input
              className="font-mono text-xs"
              placeholder="provider/model-name"
              value={form.preferred_model}
              onChange={(e) => update("preferred_model", e.target.value)}
            />
          )}
        </div>
      </Section>

      <Section
        title="About you"
        description="Used as context when AI writes your messages."
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="sender_name" className="text-xs">
              Your name
            </Label>
            <Input
              id="sender_name"
              value={form.sender_name}
              onChange={(e) => update("sender_name", e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="sender_role" className="text-xs">
              Your role
            </Label>
            <Input
              id="sender_role"
              value={form.sender_role}
              onChange={(e) => update("sender_role", e.target.value)}
            />
          </div>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="sender_company" className="text-xs">
            Company
          </Label>
          <Input
            id="sender_company"
            value={form.sender_company}
            onChange={(e) => update("sender_company", e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="sender_value_prop" className="text-xs">
            What you offer (value proposition)
          </Label>
          <Textarea
            id="sender_value_prop"
            rows={3}
            placeholder="One or two sentences explaining what you do and for whom."
            value={form.sender_value_prop}
            onChange={(e) => update("sender_value_prop", e.target.value)}
          />
        </div>
      </Section>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save settings"}
        </Button>
      </div>
    </form>
  )
}

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <div className="border border-border rounded-lg bg-card p-5 space-y-4">
      <div>
        <h2 className="font-medium">{title}</h2>
        {description && (
          <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
}
