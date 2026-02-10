import Link from "next/link"

export default function LenderDashboardPage() {
  const summary = [
    { label: "Total Applications", value: "1,248", change: "+6.1%" },
    { label: "Approved", value: "812", change: "+4.5%" },
    { label: "Rejected", value: "436", change: "-2.1%" },
    { label: "Approval Rate", value: "65.1%", change: "+1.3 pts" },
  ]

  const trend = [
    { month: "Sep", approvals: 42, rejections: 18 },
    { month: "Oct", approvals: 56, rejections: 24 },
    { month: "Nov", approvals: 61, rejections: 31 },
    { month: "Dec", approvals: 68, rejections: 28 },
    { month: "Jan", approvals: 72, rejections: 29 },
    { month: "Feb", approvals: 63, rejections: 22 },
  ]

  const recentDecisions = [
    { id: "LN-24098", applicant: "Aarav Mehta", amount: "$42,000", status: "Approved", date: "Feb 7, 2026" },
    { id: "LN-24097", applicant: "Nina Ortiz", amount: "$18,500", status: "Rejected", date: "Feb 7, 2026" },
    { id: "LN-24096", applicant: "Kofi Mensah", amount: "$61,200", status: "Approved", date: "Feb 6, 2026" },
    { id: "LN-24095", applicant: "Elena Petrova", amount: "$27,750", status: "Approved", date: "Feb 6, 2026" },
    { id: "LN-24094", applicant: "Miles Carter", amount: "$15,900", status: "Rejected", date: "Feb 5, 2026" },
  ]

  return (
    <main className="min-h-screen bg-[#e8edf7] px-4 py-8 text-[#1b2644] sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-28px_rgba(33,59,120,0.35)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5673b6]">Lender Dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1b2644]">Loan Decision Overview</h1>
            <p className="mt-2 text-sm text-[#5a6d9d]">
              Live view of approvals and rejections across lending programs.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/home"
              className="rounded-full border border-[#cfdbf6] bg-[#f3f7ff] px-4 py-2 text-xs font-semibold text-[#2e4f9b] transition hover:bg-[#e9f0ff]"
            >
              Workbench
            </Link>
            <a
              href="/api/report/pdf"
              className="rounded-full bg-[#2555e9] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f49cc]"
            >
              Export Report
            </a>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summary.map((item) => (
            <article
              key={item.label}
              className="rounded-2xl border border-[#d6dff3] bg-white p-5 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">{item.label}</p>
              <p className="mt-3 text-3xl font-semibold text-[#1b2644]">{item.value}</p>
              <p className="mt-2 text-xs text-[#1f8c5c]">{item.change} vs last month</p>
            </article>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Decisions Trend</p>
                <h2 className="mt-2 text-xl font-semibold text-[#1b2644]">Approvals vs Rejections</h2>
              </div>
              <p className="text-xs font-semibold text-[#5d74aa]">Last 6 months</p>
            </div>

            <div className="mt-6 grid grid-cols-6 gap-3">
              {trend.map((item) => (
                <div key={item.month} className="flex flex-col items-center gap-2">
                  <div className="flex h-36 items-end gap-1.5">
                    <div className="w-4 rounded-t-md bg-[#2555e9]" style={{ height: `${item.approvals * 1.6}px` }} />
                    <div className="w-4 rounded-t-md bg-[#6f55f5]" style={{ height: `${item.rejections * 1.6}px` }} />
                  </div>
                  <span className="text-xs text-[#5a6d9d]">{item.month}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#536693]">
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#2555e9]" />Approved</span>
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#6f55f5]" />Rejected</span>
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Decision Mix</p>
            <h2 className="mt-2 text-xl font-semibold text-[#1b2644]">Portfolio Balance</h2>
            <div className="mt-6 flex items-center justify-center">
              <div
                className="relative h-40 w-40 rounded-full"
                style={{ background: "conic-gradient(#2555e9 0deg 234deg,#f05b5b 234deg 360deg)" }}
              >
                <div className="absolute inset-7 rounded-full bg-white" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-3xl font-semibold text-[#1b2644]">65%</p>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Approved</p>
                </div>
              </div>
            </div>
            <div className="mt-6 space-y-2 text-xs text-[#536693]">
              <p className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#2555e9]" />Approved loans</p>
              <p className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#f05b5b]" />Rejected loans</p>
              <p className="text-[#1b2644]">Avg ticket size: <span className="font-semibold">$38,200</span></p>
              <p className="text-[#1b2644]">Avg decision time: <span className="font-semibold">6.3 hrs</span></p>
            </div>
          </article>
        </section>

        <section className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-28px_rgba(33,59,120,0.35)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">Recent Decisions</p>
              <h2 className="mt-2 text-xl font-semibold text-[#1b2644]">Latest approvals and rejections</h2>
            </div>
            <button className="text-xs font-semibold text-[#2e4f9b] hover:underline">View all</button>
          </div>

          <div className="mt-6 divide-y divide-[#e2eafe]">
            {recentDecisions.map((row) => (
              <div key={row.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-[#1b2644]">{row.applicant}</p>
                  <p className="text-xs text-[#5a6d9d]">
                    {row.id} · {row.date}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-[#2f4577]">{row.amount}</span>
                  <span
                    className={`rounded-full px-3 py-1 font-semibold ${
                      row.status === "Approved"
                        ? "bg-[#e8f8ef] text-[#18875a]"
                        : "bg-[#fdeeee] text-[#c04343]"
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
