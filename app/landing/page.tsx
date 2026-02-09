import Link from "next/link"

export default function LandingPage() {
  const stats = [
    { label: "Documents Ingested", value: "2.3M+" },
    { label: "Entity Accuracy", value: "99.2%" },
    { label: "Avg Insight Latency", value: "< 200ms" },
    { label: "Fraud Flags Resolved", value: "84K+" },
  ]

  const pillars = [
    {
      title: "Evidence-First Analysis",
      description:
        "Cross-verifies salary, bank, tax, and identity records before issuing risk signals.",
    },
    {
      title: "Auditor-Friendly Output",
      description:
        "Delivers clean reports with traceable reasoning so teams can make fast, defensible decisions.",
    },
    {
      title: "Fintech-Grade Reliability",
      description:
        "Built for high-volume lending workflows with consistent review standards and governance.",
    },
  ]

  return (
    <main className="min-h-screen bg-[#e8edf7] px-4 py-8 text-[#1b2644] sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#d6dff3] bg-white p-5 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)] sm:p-6">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-[#2555e9]" />
            <span className="text-xs font-semibold uppercase tracking-[0.35em] text-[#5673b6]">
              VeriAudit
            </span>
          </div>
          <nav className="flex items-center gap-2 text-xs font-semibold text-[#5673b6]">
            <Link
              href="/home"
              className="rounded-full border border-[#cfdbf6] bg-[#f3f7ff] px-4 py-2 transition hover:bg-[#e8efff]"
            >
              Workbench
            </Link>
            <Link
              href="/auth"
              className="rounded-full bg-[#2555e9] px-4 py-2 text-white transition hover:bg-[#1f49cc]"
            >
              Sign In
            </Link>
          </nav>
        </header>

        <section>
          <article className="flex min-h-[420px] items-center justify-center rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)] sm:p-10">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5673b6]">
              Forensic Document Intelligence
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-[#1b2644] sm:text-6xl">
                Trustworthy Credit Decisions,
                <br className="hidden sm:block" />
                Backed by Verifiable Evidence
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#5a6d9d] sm:text-lg">
                VeriAudit analyzes fragmented financial records and converts them into structured,
                auditor-readable risk reports for lenders.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/home"
                  className="rounded-xl bg-[#2555e9] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f49cc]"
                >
                  Enter Workbench
                </Link>
                <Link
                  href="/auth"
                  className="rounded-xl border border-[#cfdbf6] bg-[#f3f7ff] px-6 py-3 text-sm font-semibold text-[#2e4f9b] transition hover:bg-[#e8efff]"
                >
                  View Access Portal
                </Link>
              </div>
            </div>
          </article>
        </section>

        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((item) => (
            <article
              key={item.label}
              className="rounded-2xl border border-[#d6dff3] bg-white p-4 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]"
            >
              <p className="text-2xl font-semibold text-[#1b2644]">{item.value}</p>
              <p className="mt-1 text-xs text-[#5a6d9d]">{item.label}</p>
            </article>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pillars.map((pillar) => (
            <article
              key={pillar.title}
              className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]"
            >
              <h3 className="text-lg font-semibold text-[#1b2644]">{pillar.title}</h3>
              <p className="mt-3 text-sm text-[#5a6d9d]">{pillar.description}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}
