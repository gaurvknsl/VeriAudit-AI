"use client"

import { useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { MagneticButton } from "@/components/magnetic-button"

const ParticlesBg = dynamic(
  () => import("@/components/particles-bg").then((mod) => mod.ParticlesBg),
  { ssr: false }
)

export default function RegisterPage() {
  const [company, setCompany] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  return (
    <main className="relative min-h-screen overflow-hidden">
      <ParticlesBg speed={0.3} />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <div className="glass-card w-full max-w-md rounded-3xl border border-border/50 bg-card/60 p-8 backdrop-blur-xl">
          <div className="mb-8 text-center">
            <p className="text-xs font-mono text-muted-foreground/60 tracking-[0.4em] uppercase">
              Lender Onboarding
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">
              Register for VeriAudit
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Create your lender workspace in minutes.
            </p>
          </div>

          <form className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground/70 tracking-widest uppercase">
                Institution
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background/40 px-4 py-3 text-sm outline-none ring-0 transition focus:border-primary/50"
                placeholder="Atlas Lending Co."
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground/70 tracking-widest uppercase">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background/40 px-4 py-3 text-sm outline-none ring-0 transition focus:border-primary/50"
                placeholder="Jordan Lee"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-muted-foreground/70 tracking-widest uppercase">
                Work Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-border/60 bg-background/40 px-4 py-3 text-sm outline-none ring-0 transition focus:border-primary/50"
                placeholder="lender@veriaudit.ai"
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
              data-cursor-hover
            >
              Create Account
            </MagneticButton>
          </form>

          <div className="mt-6 text-center text-xs text-muted-foreground/60">
            Already registered?{" "}
            <Link href="/auth" className="text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
