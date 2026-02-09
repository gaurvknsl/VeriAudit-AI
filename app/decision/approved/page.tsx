"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

export default function LoanApprovedPage() {
  const router = useRouter()

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/home")
    }, 2000)
    return () => clearTimeout(timer)
  }, [router])

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#1a0f2a,transparent_55%),radial-gradient(circle_at_80%_20%,#0b2230,transparent_45%),linear-gradient(180deg,#05030a,transparent_70%)]" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <div className="glass-card w-full max-w-md rounded-3xl border border-border/50 bg-card/60 p-8 text-center backdrop-blur-xl">
          <p className="text-xs font-mono uppercase tracking-[0.4em] text-muted-foreground">
            Decision Recorded
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground">
            Loan Approved
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            The applicant has been notified. Redirecting to the workbench.
          </p>
          <Link
            href="/home"
            className="mt-6 inline-flex rounded-full border border-border/60 bg-card/40 px-5 py-2 text-xs text-foreground transition-colors hover:border-primary/40"
          >
            Go now
          </Link>
        </div>
      </div>
    </main>
  )
}
