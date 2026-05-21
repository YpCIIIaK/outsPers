import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Sparkles, Target, Mail } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <div className="size-6 rounded-md bg-foreground flex items-center justify-center">
              <Sparkles className="size-3.5 text-background" />
            </div>
            LeadHunter
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/auth/login">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/auth/sign-up">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-3xl text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            AI-powered cold outreach, free forever
          </div>
          <h1 className="text-5xl md:text-6xl font-semibold tracking-tight text-balance">
            Personal cold emails that actually get replies.
          </h1>
          <p className="text-lg text-muted-foreground text-pretty max-w-xl mx-auto leading-relaxed">
            Add a lead, paste their website, pick any model from OpenRouter — get a personalized
            first message ready to send. No subscriptions, no limits.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button asChild size="lg">
              <Link href="/auth/sign-up">Start for free</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/auth/login">Sign in</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-16 text-left">
            <Feature
              icon={<Target className="size-4" />}
              title="Smart lead capture"
              text="Add manually, import CSV, or paste a website to auto-extract context."
            />
            <Feature
              icon={<Sparkles className="size-4" />}
              title="Any AI model"
              text="Bring your OpenRouter key — choose GPT, Claude, Llama, anything."
            />
            <Feature
              icon={<Mail className="size-4" />}
              title="You stay in control"
              text="Every draft is reviewed and approved before it goes anywhere."
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-border">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between text-xs text-muted-foreground">
          <span>LeadHunter</span>
          <span>Built with Next.js, Supabase & AI SDK</span>
        </div>
      </footer>
    </div>
  )
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="p-5 rounded-lg border border-border bg-card">
      <div className="size-8 rounded-md bg-secondary flex items-center justify-center mb-3">
        {icon}
      </div>
      <div className="font-medium mb-1">{title}</div>
      <div className="text-sm text-muted-foreground leading-relaxed">{text}</div>
    </div>
  )
}
