"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sparkles, Users, Mail, Settings, Megaphone } from "lucide-react"
import { cn } from "@/lib/utils"

const nav = [
  { href: "/dashboard", label: "Overview", icon: Sparkles },
  { href: "/dashboard/leads", label: "Leads", icon: Users },
  { href: "/dashboard/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/dashboard/messages", label: "Messages", icon: Mail },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

export function DashboardSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 shrink-0 border-r border-border bg-sidebar hidden md:flex flex-col">
      <div className="h-14 px-4 flex items-center border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold text-sm">
          <div className="size-6 rounded-md bg-foreground flex items-center justify-center">
            <Sparkles className="size-3.5 text-background" />
          </div>
          LeadHunter
        </Link>
      </div>
      <nav className="flex-1 p-2 flex flex-col gap-0.5">
        {nav.map((item) => {
          const Icon = item.icon
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 px-3 h-9 rounded-md text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
      <div className="p-3 text-xs text-muted-foreground border-t border-border">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Free tier
        </div>
      </div>
    </aside>
  )
}
