"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useMemo, useState } from "react"

type CallbackStatus = "loading" | "success" | "error"

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<main role="status">Finalizing authentication...</main>}>
      <AuthCallback />
    </Suspense>
  )
}

function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<CallbackStatus>("loading")
  const [message, setMessage] = useState("Finalizing authentication...")

  const nextPath = useMemo(() => {
    const value = searchParams.get("next")
    if (!value || !value.startsWith("/") || value.startsWith("//")) return "/home"
    return value
  }, [searchParams])

  useEffect(() => {
    const error = searchParams.get("error")
    const success = searchParams.get("success")

    if (error) {
      setStatus("error")
      setMessage(`Google sign-in failed: ${error}`)
      return
    }

    if (!success) {
      setStatus("error")
      setMessage("Invalid callback response.")
      return
    }

    const verify = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" })
        if (!res.ok) {
          setStatus("error")
          setMessage("Session creation failed. Please try again.")
          return
        }
        setStatus("success")
        setMessage("Authentication complete. Redirecting...")
        router.replace(nextPath)
      } catch {
        setStatus("error")
        setMessage("Network error while finalizing login.")
      }
    }

    verify()
  }, [nextPath, router, searchParams])

  return (
    <main className="min-h-screen bg-[#e8edf7] px-4 py-8 text-[#1b2644] sm:px-6 lg:px-10">
      <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center justify-center">
        <article className="w-full rounded-3xl border border-[#d6dff3] bg-white p-8 text-center shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5673b6]">Authentication</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#1b2644]">
            {status === "error" ? "Sign-in Unsuccessful" : "Completing Sign-in"}
          </h1>
          <p className="mt-3 text-sm text-[#5a6d9d]">{message}</p>

          {status === "loading" && (
            <div className="mx-auto mt-6 h-8 w-8 animate-spin rounded-full border-2 border-[#cfdbf6] border-t-[#2555e9]" />
          )}

          {status === "error" && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link
                href="/auth"
                className="rounded-xl bg-[#2555e9] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f49cc]"
              >
                Back to Sign In
              </Link>
              <Link
                href="/landing"
                className="rounded-xl border border-[#cfdbf6] bg-[#f3f7ff] px-5 py-2.5 text-sm font-semibold text-[#2e4f9b] transition hover:bg-[#e8efff]"
              >
                Go to Landing
              </Link>
            </div>
          )}
        </article>
      </div>
    </main>
  )
}
