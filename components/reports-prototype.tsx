import Link from "next/link"

type KPI = {
  title: string
  value: string
  change: string
  positive?: boolean
}

const kpis: KPI[] = [
  { title: "Total Audits", value: "1,248", change: "+8.2% vs last month", positive: true },
  { title: "Flagged Cases", value: "172", change: "-4.1% vs last month", positive: true },
  { title: "Average Risk", value: "34 / 100", change: "+2.5 risk points", positive: false },
]

const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"]
const approvals = [22, 28, 34, 30, 38, 36]
const reviews = [12, 18, 21, 17, 20, 24]

const channels = [
  { name: "Salary", score: 92, color: "#2555e9" },
  { name: "Bank", score: 86, color: "#6f55f5" },
  { name: "Identity", score: 94, color: "#1fb872" },
]

export function ReportsPrototype() {
  return (
    <section className="min-h-screen bg-[#e8edf7] px-4 py-8 text-[#1b2644] sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-28px_rgba(33,59,120,0.35)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5673b6]">Reports Prototype</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1b2644]">Forensic Portfolio Snapshot</h1>
            <p className="mt-2 text-sm text-[#5a6d9d]">Fintech trust theme preview for the post-upload reports surface.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard" className="rounded-full border border-[#cfdbf6] bg-[#f3f7ff] px-4 py-2 text-xs font-semibold text-[#2e4f9b] transition hover:bg-[#e9f0ff]">
              Dashboard
            </Link>
            <button className="rounded-full bg-[#2555e9] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f49cc]">
              Export Report
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.8fr_1fr_1fr]">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#1b2644]">Verification Coverage</h2>
              <span className="text-xs font-semibold text-[#5d74aa]">This year</span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {channels.map((item) => (
                <div key={item.name} className="rounded-2xl bg-[#f5f8ff] p-4">
                  <div className="text-sm font-medium text-[#2b3f72]">{item.name}</div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#dfe7fb]">
                    <div className="h-full rounded-full" style={{ width: `${item.score}%`, backgroundColor: item.color }} />
                  </div>
                  <div className="mt-3 text-2xl font-semibold text-[#1b2644]">{item.score}%</div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-4 text-xs text-[#536693]">
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#2555e9]" />Automated checks</span>
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#6f55f5]" />Cross-document match</span>
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#1fb872]" />Trusted sources</span>
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <h2 className="text-xl font-semibold text-[#1b2644]">Source Mix</h2>
            <div className="mt-4 flex items-center justify-center">
              <div className="relative h-40 w-40 rounded-full" style={{ background: "conic-gradient(#2555e9 0deg 120deg,#6f55f5 120deg 210deg,#1fb872 210deg 310deg,#f05b5b 310deg 360deg)" }}>
                <div className="absolute inset-7 rounded-full bg-white" />
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2 text-xs text-[#536693]">
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#2555e9]" />Bank feeds</span>
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#6f55f5]" />Payroll docs</span>
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#1fb872]" />Gov records</span>
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#f05b5b]" />Exceptions</span>
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <h2 className="text-xl font-semibold text-[#1b2644]">Risk Snapshot</h2>
            <div className="mt-4 space-y-3">
              {kpis.map((item) => (
                <div key={item.title} className="rounded-xl bg-[#f5f8ff] p-3">
                  <div className="text-xs uppercase tracking-wide text-[#5b70a1]">{item.title}</div>
                  <div className="mt-1 text-2xl font-semibold text-[#1b2644]">{item.value}</div>
                  <div className={`mt-1 text-xs ${item.positive ? "text-[#18875a]" : "text-[#c04343]"}`}>{item.change}</div>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_2fr]">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <h2 className="text-xl font-semibold text-[#1b2644]">Income Dynamics</h2>
            <div className="mt-6 space-y-4">
              {[
                { label: "JAN", value: 62, color: "#2555e9" },
                { label: "FEB", value: 88, color: "#6f55f5" },
                { label: "MAR", value: 51, color: "#f05b5b" },
                { label: "APR", value: 79, color: "#1fb872" },
              ].map((bar) => (
                <div key={bar.label} className="grid grid-cols-[36px_1fr_38px] items-center gap-3">
                  <span className="text-sm font-medium text-[#40588f]">{bar.label}</span>
                  <div className="h-4 rounded-full bg-[#e5ecff]">
                    <div className="h-full rounded-full" style={{ width: `${bar.value}%`, backgroundColor: bar.color }} />
                  </div>
                  <span className="text-xs text-[#5a6d9d]">{bar.value}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#1b2644]">Overview</h2>
              <span className="text-xs font-semibold text-[#5d74aa]">This month</span>
            </div>
            <div className="mt-6 grid grid-cols-6 items-end gap-3">
              {months.map((month, index) => (
                <div key={month} className="flex flex-col items-center gap-2">
                  <div className="flex h-40 items-end gap-1.5">
                    <div className="w-4 rounded-t-md bg-[#2555e9]" style={{ height: `${approvals[index] * 3}px` }} />
                    <div className="w-4 rounded-t-md bg-[#6f55f5]" style={{ height: `${reviews[index] * 3}px` }} />
                  </div>
                  <span className="text-xs text-[#5a6d9d]">{month}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#536693]">
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#2555e9]" />Approved</span>
              <span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full bg-[#6f55f5]" />Manual review</span>
            </div>
          </article>
        </section>
      </div>
    </section>
  )
}
