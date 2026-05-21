import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <div className="w-full max-w-sm border border-border rounded-lg p-6 bg-card text-center">
        <div className="size-10 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="size-5 text-destructive" />
        </div>
        <h1 className="text-xl font-semibold mb-2">Authentication error</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {error ?? "Something went wrong. Please try again."}
        </p>
        <Button asChild variant="outline" className="w-full">
          <Link href="/auth/login">Back to sign in</Link>
        </Button>
      </div>
    </div>
  )
}
