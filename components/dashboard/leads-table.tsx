"use client"

import Link from "next/link"
import { useState } from "react"
import type { Lead } from "@/lib/types"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

export function LeadsTable({ leads }: { leads: Lead[] }) {
  const [query, setQuery] = useState("")

  const filtered = leads.filter((l) => {
    if (!query) return true
    const q = query.toLowerCase()
    return (
      l.full_name?.toLowerCase().includes(q) ||
      l.email?.toLowerCase().includes(q) ||
      l.company?.toLowerCase().includes(q)
    )
  })

  if (leads.length === 0) {
    return (
      <div className="border border-dashed border-border rounded-lg p-16 text-center bg-card">
        <h3 className="font-medium mb-1">No leads yet</h3>
        <p className="text-sm text-muted-foreground">
          Click &quot;Add lead&quot; or import a CSV to get started.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative max-w-sm">
        <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search leads..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="border border-border rounded-lg bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary/40">
              <th className="text-left font-medium px-4 py-2.5 text-xs text-muted-foreground">
                Name
              </th>
              <th className="text-left font-medium px-4 py-2.5 text-xs text-muted-foreground">
                Company
              </th>
              <th className="text-left font-medium px-4 py-2.5 text-xs text-muted-foreground">
                Email
              </th>
              <th className="text-left font-medium px-4 py-2.5 text-xs text-muted-foreground">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((lead) => (
              <tr
                key={lead.id}
                className="hover:bg-secondary/40 transition-colors cursor-pointer"
              >
                <td className="px-4 py-3">
                  <Link href={`/dashboard/leads/${lead.id}`} className="block">
                    <div className="font-medium">{lead.full_name || "—"}</div>
                    <div className="text-xs text-muted-foreground">{lead.role || ""}</div>
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  <Link href={`/dashboard/leads/${lead.id}`} className="block">
                    {lead.company || "—"}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs">
                  <Link href={`/dashboard/leads/${lead.id}`} className="block">
                    {lead.email || "—"}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/dashboard/leads/${lead.id}`} className="block">
                    <StatusBadge status={lead.status} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    new: "bg-secondary text-secondary-foreground",
    enriched: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    drafted: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    sent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    replied: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full ${map[status] ?? map.new}`}>
      {status}
    </span>
  )
}
