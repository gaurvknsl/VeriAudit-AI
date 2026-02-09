"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const router = useRouter()
  const [company, setCompany] = useState("")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setTimeout(() => router.push("/auth"), 500)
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
            <Link href="/auth" className="rounded-full bg-[#2555e9] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f49cc]">
              Sign In
            </Link>
          </nav>
        </header>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)] sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5673b6]">Lender Onboarding</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#1b2644] sm:text-5xl">Create your workspace</h1>
            <p className="mt-4 max-w-xl text-sm text-[#5a6d9d] sm:text-base">
              Set up your institution account to begin forensic document verification and credit-risk reporting.
            </p>
            <div className="mt-6 space-y-3 text-sm text-[#5a6d9d]">
              <p className="rounded-xl bg-[#f5f8ff] px-4 py-3">Standardized onboarding controls</p>
              <p className="rounded-xl bg-[#f5f8ff] px-4 py-3">Role-ready access for audit teams</p>
              <p className="rounded-xl bg-[#f5f8ff] px-4 py-3">Immediate handoff to verification flow</p>
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)] sm:p-8">
            <h2 className="text-xl font-semibold text-[#1b2644]">Register Account</h2>
            <p className="mt-2 text-sm text-[#5a6d9d]">Enter institution and admin credentials.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Institution</label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(event) => setCompany(event.target.value)}
                  placeholder="Atlas Lending Co."
                  className="mt-2 w-full rounded-lg border border-[#cfdbf6] bg-[#f7faff] px-3 py-2.5 text-sm text-[#1b2644] outline-none placeholder:text-[#8aa0cf] focus:border-[#9bb4ef]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Jordan Lee"
                  className="mt-2 w-full rounded-lg border border-[#cfdbf6] bg-[#f7faff] px-3 py-2.5 text-sm text-[#1b2644] outline-none placeholder:text-[#8aa0cf] focus:border-[#9bb4ef]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Work Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="lender@veriaudit.ai"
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
                {submitting ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-5 text-xs text-[#5a6d9d]">
              Already registered?{" "}
              <Link href="/auth" className="font-semibold text-[#2e4f9b] hover:underline">
                Sign in
              </Link>
            </p>
          </article>
        </section>
      </div>
    </main>
  )
}
