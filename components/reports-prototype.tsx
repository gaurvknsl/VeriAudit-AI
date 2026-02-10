import Link from "next/link"

const incomeSources = [
  { label: "Salary", value: "72%" },
  { label: "Freelance", value: "18%" },
  { label: "Business", value: "10%" },
]

const aiInsights = [
  "User overspends 22% more than peer profile in same income band.",
  "High dependency on variable income over last 4 months.",
  "Debt burden is reducing steadily, indicating positive repayment behavior.",
  "Missed utility bills 2 times in the last 3 months.",
]

const redFlags = [
  "EMI-to-income ratio at 43% (above recommended 40% threshold).",
  "Late payment streak in 2 consecutive months.",
  "Variable expenses spiked 31% in one cycle.",
]

const simulations = [
  "If an additional EMI of INR 10,000 is added, risk score may worsen by 18%.",
  "If variable expenses are reduced by 10%, eligible loan amount may improve by 12%.",
]

export function ReportsPrototype() {
  return (
    <section className="min-h-screen bg-[#e8edf7] px-4 py-8 text-[#1b2644] sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-28px_rgba(33,59,120,0.35)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5673b6]">Lending Report</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1b2644]">Borrower Financial Report</h1>
            <p className="mt-2 text-sm text-[#5a6d9d]">
              Structured view of financial stability, liabilities, payment behavior, and lending readiness.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard"
              className="rounded-full border border-[#cfdbf6] bg-[#f3f7ff] px-4 py-2 text-xs font-semibold text-[#2e4f9b] transition hover:bg-[#e9f0ff]"
            >
              Dashboard
            </Link>
            <a
              href="/api/report/pdf"
              className="rounded-full bg-[#2555e9] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f49cc]"
            >
              Export PDF
            </a>
          </div>
        </header>

        <section className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">1. User Financial Snapshot</p>
              <h2 className="mt-1 text-2xl font-semibold text-[#1b2644]">Top Summary Card</h2>
            </div>
            <span className="rounded-full bg-[#fff1f1] px-3 py-1 text-xs font-semibold text-[#c04343]">Risk Level: High</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Monthly Income</p>
              <p className="mt-2 text-2xl font-semibold text-[#1b2644]">INR 86,000</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Monthly Expenses</p>
              <p className="mt-2 text-2xl font-semibold text-[#1b2644]">INR 61,500</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Savings Rate</p>
              <p className="mt-2 text-2xl font-semibold text-[#1b2644]">28.5%</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Net Cash Flow</p>
              <p className="mt-2 text-2xl font-semibold text-[#18875a]">+INR 24,500</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Outstanding Dues</p>
              <p className="mt-2 text-2xl font-semibold text-[#1b2644]">INR 3.8L</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Readiness Score</p>
              <p className="mt-2 text-2xl font-semibold text-[#c04343]">56 / 100</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">2. Income Analysis</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Stability Over Amount</h3>
            <div className="mt-4 space-y-3">
              {incomeSources.map((source) => (
                <div key={source.label} className="rounded-xl bg-[#f5f8ff] p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#2f4577]">{source.label}</span>
                    <span className="font-semibold text-[#1b2644]">{source.value}</span>
                  </div>
                </div>
              ))}
            </div>
            <ul className="mt-4 list-disc space-y-1 pl-4 text-sm text-[#5a6d9d]">
              <li>Income consistency evaluated over last 12 months.</li>
              <li>Income-to-expense ratio: 1.39x.</li>
              <li>Trend: Moderate month-to-month volatility.</li>
            </ul>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">3. Expense Breakdown</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Financial Discipline View</h3>
            <div className="mt-4 space-y-3 text-sm text-[#2f4577]">
              <div className="rounded-xl bg-[#f5f8ff] p-3">Fixed expenses (rent, EMI, bills): INR 33,000</div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">Variable expenses (food, shopping, travel): INR 22,500</div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">Discretionary spending: 21% of total expenses</div>
              <div className="rounded-xl bg-[#fff1f1] p-3 text-[#c04343]">Expense anomaly: 31% spike detected in January</div>
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">4. Debt & Liability Overview</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Critical Debt Positioning</h3>
            <div className="mt-4 space-y-3 text-sm text-[#2f4577]">
              <div className="rounded-xl bg-[#f5f8ff] p-3">Active loans / EMIs: 3</div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">Credit card dues: INR 42,000</div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">EMI-to-income ratio: 43%</div>
              <div className="rounded-xl bg-[#fff1f1] p-3 text-[#c04343]">Red flag: EMI burden above 40% lender threshold</div>
            </div>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">5. Payment Behavior Report</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Trustworthiness Pattern</h3>
            <ul className="mt-4 list-disc space-y-2 pl-4 text-sm text-[#5a6d9d]">
              <li>On-time payment percentage: 84%</li>
              <li>Late payment history: 3 instances in last 6 months</li>
              <li>Default flags: None</li>
              <li>Bill payment regularity: Medium consistency</li>
            </ul>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">6. Savings & Emergency Fund</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Buffer Strength</h3>
            <ul className="mt-4 list-disc space-y-2 pl-4 text-sm text-[#5a6d9d]">
              <li>Total savings: INR 2.1L</li>
              <li>Emergency fund coverage: 3.4 months</li>
              <li>Savings consistency: Deposits in 10 of last 12 months</li>
              <li>Investment presence: SIP + PF contributions active</li>
            </ul>
            <p className="mt-4 rounded-xl bg-[#e8f8ef] px-3 py-2 text-sm font-medium text-[#18875a]">
              Green signal: Emergency buffer is above 3 months.
            </p>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">7. Lending Readiness Score</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Risk Score / Label / Tips</h3>
            <div className="mt-5 flex items-center gap-5">
              <div
                className="relative h-32 w-32 rounded-full"
                style={{ background: "conic-gradient(#f05b5b 0deg 160deg,#ffcf8b 160deg 240deg,#1fb872 240deg 360deg)" }}
              >
                <div className="absolute inset-5 rounded-full bg-white" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold text-[#1b2644]">56</span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5d74aa]">/ 100</span>
                </div>
              </div>
              <div className="text-sm">
                <p className="font-semibold text-[#c04343]">Risk Label: Medium-High</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-[#5a6d9d]">
                  <li>Reduce EMI burden below 35%</li>
                  <li>Stabilize variable expenses</li>
                  <li>Improve on-time payment streak</li>
                </ul>
              </div>
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">8. AI Insights & Red Flags</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">High-Value Underwriting Signals</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-[#2f4577]">AI Insights</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#5a6d9d]">
                  {aiInsights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#2f4577]">Red Flags</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#5a6d9d]">
                  {redFlags.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">9. Scenario Simulations</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Future Impact Modeling</h3>
            <ul className="mt-4 list-disc space-y-2 pl-4 text-sm text-[#5a6d9d]">
              {simulations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">10. Downloadable / Shareable Report</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Lender-Ready Delivery</h3>
            <ul className="mt-4 list-disc space-y-2 pl-4 text-sm text-[#5a6d9d]">
              <li>PDF export with summary + annexure</li>
              <li>Timestamped and tamper-resistant output</li>
              <li>Secure sharing for audit and credit teams</li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="/api/report/pdf"
                className="rounded-xl bg-[#2555e9] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f49cc]"
              >
                Download PDF
              </a>
              <button className="rounded-xl border border-[#cfdbf6] bg-[#f3f7ff] px-4 py-2 text-sm font-semibold text-[#2e4f9b] transition hover:bg-[#e8efff]">
                Share Report
              </button>
            </div>
          </article>
        </section>
      </div>
    </section>
  )
}
