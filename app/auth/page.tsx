"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

export default function AuthPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const nextPath = (() => {
    const value = searchParams.get("next")
    if (!value || !value.startsWith("/") || value.startsWith("//")) return "/home"
    return value
  })()

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      })
      if (!response.ok) {
        setError("Invalid email or password.")
        setSubmitting(false)
        return
      }
      router.push(nextPath)
    } catch {
      setError("Unable to sign in right now. Please try again.")
      setSubmitting(false)
    }
  }

  const handleGoogleSignIn = () => {
    const url = `/api/auth/google/start?next=${encodeURIComponent(nextPath)}`
    window.location.href = url
  }

  return (
    <main className="min-h-screen bg-[#e8edf7] px-4 py-8 text-[#1b2644] sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#d6dff3] bg-white p-5 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)] sm:p-6">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-[#2555e9]" />
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-[#5673b6]">VeriAudit</span>
          </div>
          <nav className="flex items-center gap-2">
            <Link href="/landing" className="rounded-full border border-[#cfdbf6] bg-[#f3f7ff] px-4 py-2 text-xs font-semibold text-[#2e4f9b] transition hover:bg-[#e8efff]">
              Landing
            </Link>
            <Link href="/register" className="rounded-full bg-[#2555e9] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f49cc]">
              Register
            </Link>
          </nav>
        </header>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)] sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5673b6]">Secure Access</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1b2644] sm:text-5xl">Sign in to continue</h1>
            <p className="mt-4 max-w-xl text-sm text-[#5a6d9d] sm:text-base">
              Access your forensic workbench and continue lender verification with auditable reports.
            </p>
            <div className="mt-6 grid max-w-md grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-[#f5f8ff] p-4">
                <p className="font-semibold text-[#1b2644]">99.2%</p>
                <p className="mt-1 text-xs text-[#5a6d9d]">Extraction accuracy</p>
              </div>
              <div className="rounded-xl bg-[#f5f8ff] p-4">
                <p className="font-semibold text-[#1b2644]">&lt;200ms</p>
                <p className="mt-1 text-xs text-[#5a6d9d]">Insight latency</p>
              </div>
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)] sm:p-8">
            <h2 className="text-xl font-semibold text-[#1b2644]">Account Login</h2>
            <p className="mt-2 text-sm text-[#5a6d9d]">Use your registered work email and password.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#cfdbf6] bg-[#f7faff] px-4 py-3 text-sm font-semibold text-[#2e4f9b] transition hover:bg-[#edf3ff]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.8 2.4 2.6 6.6 2.6 11.8S6.8 21.2 12 21.2c6.9 0 9.2-4.8 9.2-7.3 0-.5-.1-.9-.1-1.3H12z" />
                </svg>
                Continue with Google
              </button>

              <div className="relative py-1">
                <div className="h-px w-full bg-[#dbe5fb]" />
                <span className="absolute left-1/2 top-0 -translate-x-1/2 bg-white px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7d92c0]">
                  Or use email
                </span>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="analyst@veriaudit.ai"
                  className="mt-2 w-full rounded-lg border border-[#cfdbf6] bg-[#f7faff] px-3 py-2.5 text-sm text-[#1b2644] outline-none placeholder:text-[#8aa0cf] focus:border-[#9bb4ef]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="********"
                  className="mt-2 w-full rounded-lg border border-[#cfdbf6] bg-[#f7faff] px-3 py-2.5 text-sm text-[#1b2644] outline-none placeholder:text-[#8aa0cf] focus:border-[#9bb4ef]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#2555e9] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1f49cc] disabled:cursor-not-allowed disabled:bg-[#9fb4ea]"
              >
                {submitting ? "Authenticating..." : "Continue"}
              </button>

              {error && <p className="text-xs text-[#c04343]">{error}</p>}
            </form>

            <p className="mt-5 text-xs text-[#5a6d9d]">
              New lender?{" "}
              <Link href="/register" className="font-semibold text-[#2e4f9b] hover:underline">
                Create an account
              </Link>
            </p>
          </article>
        </section>
      </div>
    </main>
  )
}
