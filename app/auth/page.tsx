"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { MagneticButton } from "@/components/magnetic-button"

const ParticlesBg = dynamic(
  () => import("@/components/particles-bg").then((mod) => mod.ParticlesBg),
  { ssr: false }
)

export default function AuthPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setTimeout(() => {
      router.push("/home")
    }, 400)
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <ParticlesBg speed={0.35} />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <div className="glass-card w-full max-w-md rounded-3xl border border-border/50 bg-card/60 p-8 backdrop-blur-xl">
          <div className="mb-8 text-center">
            <p className="text-xs font-mono text-muted-foreground/60 tracking-[0.4em] uppercase">
              Secure Access
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">
              Sign in to VeriAudit
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Authenticate once to reach the forensic workbench.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground/70 tracking-widest uppercase">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background/40 px-4 py-3 text-sm outline-none ring-0 transition focus:border-primary/50"
                placeholder="analyst@veriaudit.ai"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground/70 tracking-widest uppercase">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background/40 px-4 py-3 text-sm outline-none ring-0 transition focus:border-primary/50"
                placeholder="••••••••"
              />
            </div>

            <MagneticButton
              type="submit"
              className="w-full rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              disabled={submitting}
              data-cursor-hover
            >
              {submitting ? "Authenticating..." : "Continue"}
            </MagneticButton>
          </form>

          <div className="mt-6 text-center text-xs text-muted-foreground/60">
            <div className="flex flex-col items-center gap-2">
              <span>
                Need the public overview?{" "}
                <Link href="/landing" className="text-primary hover:underline">
                  Visit landing page
                </Link>
              </span>
              <span>
                New lender?{" "}
                <Link href="/register" className="text-primary hover:underline">
                  Register here
                </Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
