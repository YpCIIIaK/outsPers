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
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Upload } from "lucide-react"
import { toast } from "sonner"

// Minimal CSV parser (handles quoted fields with commas)
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ""
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') {
        inQuotes = false
      } else {
        field += c
      }
    } else {
      if (c === '"') {
        inQuotes = true
      } else if (c === ",") {
        row.push(field)
        field = ""
      } else if (c === "\n" || c === "\r") {
        if (field !== "" || row.length) {
          row.push(field)
          rows.push(row)
          row = []
          field = ""
        }
        if (c === "\r" && text[i + 1] === "\n") i++
      } else {
        field += c
      }
    }
  }
  if (field !== "" || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows
}

const FIELD_MAP: Record<string, string> = {
  name: "full_name",
  full_name: "full_name",
  fullname: "full_name",
  "first name": "full_name",
  email: "email",
  "email address": "email",
  company: "company",
  organization: "company",
  role: "role",
  title: "role",
  position: "role",
  website: "website",
  url: "website",
  linkedin: "linkedin",
  "linkedin url": "linkedin",
  notes: "notes",
}

export function ImportCsvDialog() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState<File | null>(null)

  const handleImport = async () => {
    if (!file) return
    setLoading(true)
    try {
      const text = await file.text()
      const rows = parseCsv(text).filter((r) => r.length > 0)
      if (rows.length < 2) {
        toast.error("CSV is empty")
        setLoading(false)
        return
      }
      const headers = rows[0].map((h) => h.trim().toLowerCase())
      const records = rows.slice(1).map((r) => {
        const obj: Record<string, string> = {}
        headers.forEach((h, idx) => {
          const key = FIELD_MAP[h]
          if (key) obj[key] = (r[idx] ?? "").trim()
        })
        return obj
      })

      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        toast.error("Not signed in")
        setLoading(false)
        return
      }

      const inserts = records
        .filter((r) => Object.values(r).some(Boolean))
        .map((r) => ({
          user_id: user.id,
          full_name: r.full_name || null,
          email: r.email || null,
          company: r.company || null,
          role: r.role || null,
          website: r.website || null,
          linkedin: r.linkedin || null,
          notes: r.notes || null,
          status: "new",
        }))

      if (inserts.length === 0) {
        toast.error("No valid rows found")
        setLoading(false)
        return
      }

      const { error } = await supabase.from("leads").insert(inserts)
      if (error) {
        toast.error(error.message)
        setLoading(false)
        return
      }
      toast.success(`Imported ${inserts.length} leads`)
      setOpen(false)
      setFile(null)
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Upload className="size-4" />
          Import CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Import leads from CSV</DialogTitle>
          <DialogDescription>
            Supported headers: name, email, company, role, website, linkedin, notes.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-secondary file:text-secondary-foreground file:text-sm hover:file:bg-secondary/80"
          />
          {file && (
            <div className="text-xs text-muted-foreground">
              {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleImport} disabled={!file || loading}>
            {loading ? "Importing..." : "Import"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
