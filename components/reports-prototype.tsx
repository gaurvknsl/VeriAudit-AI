import Link from "next/link"

interface AnalysisResult {
  status: string
  user: string
  intelligence: {
    document_type: string
    metadata: Record<string, unknown>
    financials: {
      currency: string
      total_amount: number
    }
    line_items: Array<Record<string, unknown>>
  }
  rules: {
    verdict: string
    risk_score: number
    reasons: string[]
    summary: {
      total_credits: number
      salary_verified: boolean
    }
  }
  audit: {
    doc_id: string
    verdict: string
    saved_to_db: boolean
  }
}

interface ReportsPrototypeProps {
  analysisResult: AnalysisResult
}

export function ReportsPrototype({ analysisResult }: ReportsPrototypeProps) {
  // Extract data from analysis result
  const riskScore = analysisResult.rules.risk_score
  const verdict = analysisResult.rules.verdict
  const totalCredits = analysisResult.rules.summary.total_credits
  const salaryVerified = analysisResult.rules.summary.salary_verified
  const redFlags = analysisResult.rules.reasons
  const totalAmount = analysisResult.intelligence.financials.total_amount
  const currency = analysisResult.intelligence.financials.currency
  const lineItems = analysisResult.intelligence.line_items


  // Calculate statistics from line items
  // FIX: Use ALL credit transactions for income, not just SALARY category
  // Many transactions don't have SALARY keyword in description
  const creditItems = lineItems.filter((item: any) => item.type === "CREDIT")
  const salaryItems = lineItems.filter((item: any) => item.category === "SALARY")
  const totalSalary = creditItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0)

  const expenseItems = lineItems.filter((item: any) => item.type === "DEBIT")
  const totalExpenses = expenseItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0)

  const savingsRate = totalSalary > 0 ? ((totalSalary - totalExpenses) / totalSalary * 100).toFixed(1) : "0"
  const netCashFlow = totalSalary - totalExpenses


  // Risk level determination
  const getRiskLevel = (score: number) => {
    if (score >= 70) return { label: "Low Risk", color: "bg-[#e8f8ef] text-[#18875a]" }
    if (score >= 40) return { label: "Medium Risk", color: "bg-[#fff8e6] text-[#c07c00]" }
    return { label: "High Risk", color: "bg-[#fff1f1] text-[#c04343]" }
  }

  const riskLevel = getRiskLevel(riskScore)

  // Income sources (calculated from line items)
  const salaryCount = lineItems.filter((item: any) => item.category === "SALARY").length
  const totalTransactions = lineItems.length
  const salaryPercentage = totalTransactions > 0 ? ((salaryCount / totalTransactions) * 100).toFixed(0) : "0"

  // Expense breakdown calculations
  const rentItems = lineItems.filter((item: any) => item.category === "RENT")
  const emiItems = lineItems.filter((item: any) => item.category === "EMI")
  const foodItems = lineItems.filter((item: any) => item.category === "FOOD")
  const alcoholItems = lineItems.filter((item: any) => item.category === "ALCOHOL")
  const gamblingItems = lineItems.filter((item: any) => item.category === "GAMBLING")

  const totalRent = rentItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0)
  const totalEMI = emiItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0)
  const totalFood = foodItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0)
  const totalAlcohol = alcoholItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0)
  const totalGambling = gamblingItems.reduce((sum: number, item: any) => sum + (item.amount || 0), 0)

  const fixedExpenses = totalRent + totalEMI
  const variableExpenses = totalFood + totalAlcohol + totalGambling
  const discretionaryPercentage = totalExpenses > 0 ? ((variableExpenses / totalExpenses) * 100).toFixed(0) : "0"

  // Income to expense ratio
  const incomeToExpenseRatio = totalExpenses > 0 ? (totalSalary / totalExpenses).toFixed(2) : "0"

  // EMI to income ratio
  const emiToIncomeRatio = totalSalary > 0 ? ((totalEMI / totalSalary) * 100).toFixed(0) : "0"

  // Count EMI transactions as active loans
  const activeLoans = emiItems.length

  // Emergency fund coverage (total amount / monthly expenses)
  const emergencyMonths = totalExpenses > 0 ? (totalAmount / totalExpenses).toFixed(1) : "0"

  // Download report as JSON
  const handleDownloadReport = () => {
    const reportData = {
      generated_at: new Date().toISOString(),
      user: analysisResult.user,
      doc_id: analysisResult.audit.doc_id,
      summary: {
        risk_score: riskScore,
        verdict: verdict,
        risk_level: riskLevel.label,
        total_amount: totalAmount,
        currency: currency,
      },
      financials: {
        monthly_income: totalSalary,
        monthly_expenses: totalExpenses,
        savings_rate: savingsRate,
        net_cash_flow: netCashFlow,
        emergency_months: emergencyMonths,
      },
      breakdown: {
        fixed_expenses: fixedExpenses,
        variable_expenses: variableExpenses,
        total_emi: totalEMI,
        total_rent: totalRent,
        total_food: totalFood,
        active_loans: activeLoans,
        emi_to_income_ratio: emiToIncomeRatio,
      },
      red_flags: redFlags,
      transactions: lineItems,
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financial_report_${analysisResult.audit.doc_id}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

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
            <button
              onClick={handleDownloadReport}
              className="rounded-full bg-[#2555e9] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f49cc]"
            >
              Export Report (JSON)
            </button>
          </div>
        </header>

        <section className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">1. User Financial Snapshot</p>
              <h2 className="mt-1 text-2xl font-semibold text-[#1b2644]">Top Summary Card</h2>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${riskLevel.color}`}>
              Risk Level: {riskLevel.label}
            </span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Monthly Income</p>
              <p className="mt-2 text-2xl font-semibold text-[#1b2644]">{currency} {totalSalary.toLocaleString()}</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Monthly Expenses</p>
              <p className="mt-2 text-2xl font-semibold text-[#1b2644]">{currency} {totalExpenses.toLocaleString()}</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Savings Rate</p>
              <p className="mt-2 text-2xl font-semibold text-[#1b2644]">{savingsRate}%</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Net Cash Flow</p>
              <p className={`mt-2 text-2xl font-semibold ${netCashFlow >= 0 ? 'text-[#18875a]' : 'text-[#c04343]'}`}>
                {netCashFlow >= 0 ? '+' : ''}{currency} {netCashFlow.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Total Amount</p>
              <p className="mt-2 text-2xl font-semibold text-[#1b2644]">{currency} {totalAmount.toLocaleString()}</p>
            </div>
            <div className="rounded-xl bg-[#f5f8ff] p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">Risk Score</p>
              <p className={`mt-2 text-2xl font-semibold ${riskScore >= 70 ? 'text-[#18875a]' : riskScore >= 40 ? 'text-[#c07c00]' : 'text-[#c04343]'}`}>
                {riskScore} / 100
              </p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">2. Income Analysis</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Stability Over Amount</h3>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-[#f5f8ff] p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#2f4577]">Salary Credits</span>
                  <span className="font-semibold text-[#1b2644]">{salaryPercentage}%</span>
                </div>
              </div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#2f4577]">Total Transactions</span>
                  <span className="font-semibold text-[#1b2644]">{totalTransactions}</span>
                </div>
              </div>
            </div>
            <ul className="mt-4 list-disc space-y-1 pl-4 text-sm text-[#5a6d9d]">
              <li>Total salary credits: {salaryCount} transactions</li>
              <li>Income-to-expense ratio: {incomeToExpenseRatio}x</li>
              <li>Salary verification: {salaryVerified ? "Verified" : "Not Verified"}</li>
            </ul>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">3. Expense Breakdown</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Financial Discipline View</h3>
            <div className="mt-4 space-y-3 text-sm text-[#2f4577]">
              <div className="rounded-xl bg-[#f5f8ff] p-3">Fixed expenses (rent + EMI): {currency} {fixedExpenses.toLocaleString()}</div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">Variable expenses (food, etc.): {currency} {variableExpenses.toLocaleString()}</div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">Discretionary spending: {discretionaryPercentage}% of total expenses</div>
              {(totalAlcohol > 0 || totalGambling > 0) && (
                <div className="rounded-xl bg-[#fff1f1] p-3 text-[#c04343]">
                  Red flag: {totalAlcohol > 0 ? `Alcohol expenses: ${currency} ${totalAlcohol.toLocaleString()}` : ''}
                  {totalGambling > 0 ? ` Gambling: ${currency} ${totalGambling.toLocaleString()}` : ''}
                </div>
              )}
            </div>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">4. Debt & Liability Overview</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Critical Debt Positioning</h3>
            <div className="mt-4 space-y-3 text-sm text-[#2f4577]">
              <div className="rounded-xl bg-[#f5f8ff] p-3">Active loans / EMIs: {activeLoans}</div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">Total EMI amount: {currency} {totalEMI.toLocaleString()}</div>
              <div className="rounded-xl bg-[#f5f8ff] p-3">EMI-to-income ratio: {emiToIncomeRatio}%</div>
              {parseInt(emiToIncomeRatio) > 40 && (
                <div className="rounded-xl bg-[#fff1f1] p-3 text-[#c04343]">Red flag: EMI burden above 40% lender threshold</div>
              )}
            </div>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">5. Payment Behavior Report</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Trustworthiness Pattern</h3>
            <ul className="mt-4 list-disc space-y-2 pl-4 text-sm text-[#5a6d9d]">
              <li>Total transactions analyzed: {totalTransactions}</li>
              <li>Credit transactions: {lineItems.filter((item: any) => item.type === "CREDIT").length}</li>
              <li>Debit transactions: {lineItems.filter((item: any) => item.type === "DEBIT").length}</li>
              <li>Risk assessment: {verdict}</li>
            </ul>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">6. Savings & Emergency Fund</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Buffer Strength</h3>
            <ul className="mt-4 list-disc space-y-2 pl-4 text-sm text-[#5a6d9d]">
              <li>Total amount: {currency} {totalAmount.toLocaleString()}</li>
              <li>Emergency fund coverage: {emergencyMonths} months</li>
              <li>Net cash flow: {currency} {netCashFlow.toLocaleString()}</li>
              <li>Savings rate: {savingsRate}%</li>
            </ul>
            {parseFloat(emergencyMonths) >= 3 ? (
              <p className="mt-4 rounded-xl bg-[#e8f8ef] px-3 py-2 text-sm font-medium text-[#18875a]">
                Green signal: Emergency buffer is above 3 months.
              </p>
            ) : (
              <p className="mt-4 rounded-xl bg-[#fff1f1] px-3 py-2 text-sm font-medium text-[#c04343]">
                Warning: Emergency buffer is below 3 months.
              </p>
            )}
          </article>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">7. Lending Readiness Score</p>
            <h3 className="mt-2 text-xl font-semibold text-[#1b2644]">Risk Score / Label / Tips</h3>
            <div className="mt-5 flex items-center gap-5">
              <div
                className="relative h-32 w-32 rounded-full"
                style={{
                  background: riskScore >= 70
                    ? "conic-gradient(#1fb872 0deg 360deg)"
                    : riskScore >= 40
                      ? "conic-gradient(#ffcf8b 0deg 360deg)"
                      : "conic-gradient(#f05b5b 0deg 360deg)"
                }}
              >
                <div className="absolute inset-5 rounded-full bg-white" />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold text-[#1b2644]">{riskScore}</span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5d74aa]">/ 100</span>
                </div>
              </div>
              <div className="text-sm">
                <p className={`font-semibold ${riskScore >= 70 ? 'text-[#18875a]' : riskScore >= 40 ? 'text-[#c07c00]' : 'text-[#c04343]'}`}>
                  Risk Label: {riskLevel.label}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-[#5a6d9d]">
                  {redFlags.slice(0, 3).map((flag: string, idx: number) => (
                    <li key={idx}>{flag}</li>
                  ))}
                  {redFlags.length === 0 && <li>No specific recommendations</li>}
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
                  <li>Total salary credits: {currency} {totalSalary.toLocaleString()}</li>
                  <li>Salary verification: {salaryVerified ? "Verified" : "Not Verified"}</li>
                  <li>Total transactions analyzed: {lineItems.length}</li>
                  <li>Document type: {analysisResult.intelligence.document_type}</li>
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#2f4577]">Red Flags</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-[#5a6d9d]">
                  {redFlags.length > 0 ? (
                    redFlags.map((item: string, idx: number) => (
                      <li key={idx}>{item}</li>
                    ))
                  ) : (
                    <li>No red flags detected</li>
                  )}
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
              <li>Current risk score: {riskScore}/100 - {verdict}</li>
              <li>If expenses reduced by 10%, savings could increase by {currency} {(totalExpenses * 0.1).toLocaleString()}</li>
              <li>Total credits available: {currency} {totalCredits.toLocaleString()}</li>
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
              <button
                onClick={handleDownloadReport}
                className="rounded-xl bg-[#2555e9] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f49cc]"
              >
                Download Report (JSON)
              </button>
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
