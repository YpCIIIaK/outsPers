"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { toast } from "sonner"

export function AddLeadDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    company: "",
    role: "",
    website: "",
    linkedin: "",
    notes: "",
  })

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      toast.error("Not signed in")
      setLoading(false)
      return
    }
    const { error } = await supabase.from("leads").insert({
      user_id: user.id,
      full_name: form.full_name || null,
      email: form.email || null,
      company: form.company || null,
      role: form.role || null,
      website: form.website || null,
      linkedin: form.linkedin || null,
      notes: form.notes || null,
      status: "new",
    })
    setLoading(false)
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success("Lead added")
    setOpen(false)
    setForm({
      full_name: "",
      email: "",
      company: "",
      role: "",
      website: "",
      linkedin: "",
      notes: "",
    })
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="size-4" />
          Add lead
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New lead</DialogTitle>
          <DialogDescription>
            Add details manually. Paste a website to enable AI enrichment later.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="full_name" className="text-xs">
                Full name
              </Label>
              <Input
                id="full_name"
                value={form.full_name}
                onChange={(e) => update("full_name", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="role" className="text-xs">
                Role
              </Label>
              <Input
                id="role"
                value={form.role}
                onChange={(e) => update("role", e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="email" className="text-xs">
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="company" className="text-xs">
                Company
              </Label>
              <Input
                id="company"
                value={form.company}
                onChange={(e) => update("company", e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="website" className="text-xs">
                Website
              </Label>
              <Input
                id="website"
                placeholder="https://..."
                value={form.website}
                onChange={(e) => update("website", e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="linkedin" className="text-xs">
              LinkedIn
            </Label>
            <Input
              id="linkedin"
              value={form.linkedin}
              onChange={(e) => update("linkedin", e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="notes" className="text-xs">
              Notes
            </Label>
            <Textarea
              id="notes"
              rows={2}
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Adding..." : "Add lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
