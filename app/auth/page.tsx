import Link from "next/link"

const protectedPages = new Set(["/home", "/dashboard", "/decision/approved", "/decision/rejected"])

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string, error?: string }>;
}) {
  const params = await searchParams
  const next = params.next && protectedPages.has(params.next) ? params.next : "/home"
  const google = "/api/auth/google/start?" + new URLSearchParams({ next })
  const error = params.error === "not_configured"
    ? "Google sign-in is not configured on this server."
    : params.error
      ? "Google sign-in could not be completed. Please try again."
      : null

  return (
    <main className="min-h-screen bg-[#e8edf7] px-4 py-8 text-[#1b2644] sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-2 rounded-3xl border border-[#d6dff3] bg-white p-5 sm:p-6">
          <Link href="/landing" className="text-xs font-semibold uppercase tracking-[0.35em] text-[#5673b6]">
            VeriAudit
          </Link>
        </header>
        <section className="mx-auto w-full max-w-2xl rounded-3xl border border-[#d6dff3] bg-white p-6 sm:p-8">
          <h1 className="text-2xl font-semibold">Account Login</h1>
          <p className="mt-2 text-sm text-[#5a6d9d]">Sign in with your verified Google account to upload a document.</p>
          {error && <p role="alert" className="mt-4 text-sm text-[#a92e2e]">{error}</p>}
          <a href={google} className="mt-6 flex w-full items-center justify-center rounded-xl border border-[#cfdbf6] bg-[#f7faff] px-4 py-3 text-sm font-semibold text-[#2e4f9b] transition hover:bg-[#edf3ff]">
            Continue with Google
          </a>
        </section>
      </div>
    </main>
  )
}
