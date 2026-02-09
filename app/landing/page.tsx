import Link from "next/link"

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#2b0f3f,transparent_55%),radial-gradient(circle_at_80%_20%,#0d2b3f,transparent_45%),linear-gradient(180deg,#05030a,transparent_70%)]" />
      <div className="absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_20%_80%,rgba(255,255,255,0.12),transparent_40%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-primary" />
            <span className="text-xs font-mono uppercase tracking-[0.35em] text-muted-foreground">
              VeriAudit
            </span>
          </div>
          <nav className="flex items-center gap-4 text-xs text-muted-foreground">
            <Link href="/home" className="hover:text-foreground transition-colors">
              Workbench
            </Link>
            <Link href="/auth" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
          </nav>
        </header>

        <section className="flex flex-1 flex-col items-center justify-center text-center">
          <p className="text-xs font-mono uppercase tracking-[0.4em] text-muted-foreground">
            Forensic Document Intelligence
          </p>
          <h1 className="mt-6 text-6xl font-bold leading-none tracking-tight text-foreground sm:text-8xl">
            VeriAudit AI
          </h1>
          <p className="mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
            A clean, decisive AI that reads messy financial evidence and turns it
            into trustworthy signals.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              href="/home"
              className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Enter Workbench
            </Link>
            <Link
              href="/auth"
              className="rounded-full border border-border/60 bg-card/40 px-6 py-3 text-sm text-foreground transition-colors hover:border-primary/40"
            >
              View Access Portal
            </Link>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-8 border-t border-border/40 pt-8 text-center text-xs text-muted-foreground sm:grid-cols-3 sm:text-left">
          <div>
            <p className="text-2xl font-semibold text-foreground">200+</p>
            <p className="mt-1">Document formats supported</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-foreground">99.2%</p>
            <p className="mt-1">Entity extraction accuracy</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-foreground">&lt;200ms</p>
            <p className="mt-1">Average insight latency</p>
          </div>
        </section>
      </div>
    </main>
  )
}
