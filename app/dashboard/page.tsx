export default function LenderDashboardPage() {
  const summary = [
    { label: "Total Applications", value: "1,248" },
    { label: "Approved", value: "812" },
    { label: "Rejected", value: "436" },
    { label: "Approval Rate", value: "65.1%" },
  ]

  const recentDecisions = [
    { id: "LN-24098", applicant: "Aarav Mehta", amount: "$42,000", status: "Approved", date: "Feb 7, 2026" },
    { id: "LN-24097", applicant: "Nina Ortiz", amount: "$18,500", status: "Rejected", date: "Feb 7, 2026" },
    { id: "LN-24096", applicant: "Kofi Mensah", amount: "$61,200", status: "Approved", date: "Feb 6, 2026" },
    { id: "LN-24095", applicant: "Elena Petrova", amount: "$27,750", status: "Approved", date: "Feb 6, 2026" },
    { id: "LN-24094", applicant: "Miles Carter", amount: "$15,900", status: "Rejected", date: "Feb 5, 2026" },
  ]

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#1a0f2a,transparent_55%),radial-gradient(circle_at_80%_20%,#0b2230,transparent_45%),linear-gradient(180deg,#05030a,transparent_70%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-10">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.35em] text-muted-foreground">
              Lender Dashboard
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Loan Decision Overview
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Live view of approvals and rejections across all lending programs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-full border border-border/60 bg-card/40 px-4 py-2 text-xs text-foreground transition-colors hover:border-primary/40">
              Export report
            </button>
            <button className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
              New decision
            </button>
          </div>
        </header>

        <section className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {summary.map((item) => (
            <div
              key={item.label}
              className="glass-card rounded-2xl border border-border/40 bg-card/40 p-5"
            >
              <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-4 text-2xl font-semibold text-foreground">{item.value}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="glass-card rounded-2xl border border-border/40 bg-card/40 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  Decisions Trend
                </p>
                <h2 className="mt-2 text-lg font-semibold text-foreground">
                  Approvals vs Rejections
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">Last 6 months</p>
            </div>
            <div className="mt-6 grid grid-cols-6 gap-3 text-xs text-muted-foreground">
              {[
                { month: "Sep", approvals: 42, rejections: 18 },
                { month: "Oct", approvals: 56, rejections: 24 },
                { month: "Nov", approvals: 61, rejections: 31 },
                { month: "Dec", approvals: 68, rejections: 28 },
                { month: "Jan", approvals: 72, rejections: 29 },
                { month: "Feb", approvals: 63, rejections: 22 },
              ].map((item) => (
                <div key={item.month} className="flex flex-col items-center gap-2">
                  <div className="flex h-32 items-end gap-1">
                    <div
                      className="w-3 rounded-full bg-primary/80"
                      style={{ height: `${item.approvals}px` }}
                    />
                    <div
                      className="w-3 rounded-full bg-rose-400/80"
                      style={{ height: `${item.rejections}px` }}
                    />
                  </div>
                  <span>{item.month}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl border border-border/40 bg-card/40 p-6">
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
              Decision Mix
            </p>
            <h2 className="mt-2 text-lg font-semibold text-foreground">Portfolio Balance</h2>
            <div className="mt-6 flex items-center gap-6">
              <div className="relative h-36 w-36">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="12"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="url(#approvalGradient)"
                    strokeWidth="12"
                    strokeDasharray="327"
                    strokeDashoffset="114"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="approvalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold text-foreground">65%</span>
                  <span className="text-[10px] font-mono text-muted-foreground">Approved</span>
                </div>
              </div>
              <div className="flex flex-col gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                  <span>Approved loans</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span>Rejected loans</span>
                </div>
                <div className="text-foreground">
                  Avg ticket size: <span className="font-semibold">$38,200</span>
                </div>
                <div className="text-foreground">
                  Avg decision time: <span className="font-semibold">6.3 hrs</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 glass-card rounded-2xl border border-border/40 bg-card/40 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                Recent Decisions
              </p>
              <h2 className="mt-2 text-lg font-semibold text-foreground">
                Latest approvals and rejections
              </h2>
            </div>
            <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              View all
            </button>
          </div>

          <div className="mt-6 divide-y divide-border/40 text-sm">
            {recentDecisions.map((row) => (
              <div key={row.id} className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-foreground font-medium">{row.applicant}</p>
                  <p className="text-xs text-muted-foreground">
                    {row.id} · {row.date}
                  </p>
                </div>
                <div className="flex items-center gap-6 text-xs text-muted-foreground">
                  <span>{row.amount}</span>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      row.status === "Approved"
                        ? "bg-emerald-500/15 text-emerald-200"
                        : "bg-rose-500/15 text-rose-200"
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
