"use client"

import { FormEvent, useMemo, useState } from "react"
import Link from "next/link"
import { ReportsPrototype } from "@/components/reports-prototype"
import { LoanDecisionGraph } from "@/components/loan-decision-graph"

type VerificationMode = "file" | "lendee"

// Backend API response types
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

export default function VeriAuditHomePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [lendeeName, setLendeeName] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [hasReport, setHasReport] = useState(false)
  const [mode, setMode] = useState<VerificationMode | null>(null)
  const [sourceLabel, setSourceLabel] = useState("")
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const canVerifyByName = useMemo(() => lendeeName.trim().length >= 3, [lendeeName])

  const handleFileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedFile || isProcessing) return

    setIsProcessing(true)
    setMode("file")
    setSourceLabel(selectedFile.name)
    setError(null)
    setAnalysisResult(null)

    try {
      const formData = new FormData()
      formData.append("file1", selectedFile)

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
        credentials: "include",
      })

      if (response.status === 401) {
        window.location.href = "/auth?next=%2Fhome"
        return
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => ({ detail: "Analysis failed" }))
        throw new Error(errData.detail || "Analysis failed")
      }

      const data: AnalysisResult = await response.json()
      setAnalysisResult(data)
      setHasReport(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      console.error("Analysis error:", err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleNameSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canVerifyByName || isProcessing) return
    // For lendee name verification - placeholder for now
    setIsProcessing(true)
    setMode("lendee")
    setSourceLabel(lendeeName.trim())
    await new Promise((resolve) => setTimeout(resolve, 900))
    setHasReport(true)
    setIsProcessing(false)
  }

  const handleSignOut = async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "include" })
      if (response.ok) {
        window.location.href = "/auth"
        return
      }
    } catch {
      // The server has not confirmed session revocation yet.
    }
    setError("Sign-out could not be confirmed. Please try again.")
  }

  return (
    <main className="min-h-screen bg-[#e8edf7] px-4 py-8 text-[#1b2644] sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-28px_rgba(33,59,120,0.35)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#5673b6]">Forensic Intake</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1b2644]">VeriAudit Home</h1>
            <p className="mt-2 text-sm text-[#5a6d9d]">
              Upload evidence or verify by lendee name to generate the same report flow.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              className="rounded-full border border-[#cfdbf6] bg-[#f3f7ff] px-4 py-2 text-xs font-semibold text-[#2e4f9b] transition hover:bg-[#e9f0ff]"
            >
              Dashboard
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-full bg-[#2555e9] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f49cc]"
            >
              Sign Out
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <h2 className="text-xl font-semibold text-[#1b2644]">Upload Documents</h2>
            <p className="mt-2 text-sm text-[#5a6d9d]">
              Submit salary slips, bank statements, or ID files for forensic verification.
            </p>

            <form className="mt-5 space-y-4" onSubmit={handleFileSubmit}>
              <label className="flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#b9c9ef] bg-[#f5f8ff] px-4 py-6 text-center">
                <span className="text-sm font-medium text-[#35559b]">
                  {selectedFile ? selectedFile.name : "Choose PDF/Image/Spreadsheet"}
                </span>
                <span className="mt-1 text-xs text-[#5f75ab]">Click to browse local file</span>
                <input
                  type="file"
                  className="sr-only"
                  accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.csv,.tiff"
                  onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                />
              </label>

              <p className="text-sm text-[#5a6d9d]">
                Just trying it out?{" "}
                <a
                  href="/samples/veriaudit-demo.csv"
                  download
                  className="font-medium text-[#2555e9] underline underline-offset-2"
                >
                  Download a synthetic sample CSV
                </a>
                . It contains no real financial data.
              </p>

              <button
                type="submit"
                disabled={!selectedFile || isProcessing}
                className="w-full rounded-xl bg-[#2555e9] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1f49cc] disabled:cursor-not-allowed disabled:bg-[#9fb4ea]"
              >
                {isProcessing && mode === "file" ? "Generating report..." : "Generate Report via Upload"}
              </button>
            </form>
          </article>

          <article className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]">
            <h2 className="text-xl font-semibold text-[#1b2644]">Verify by Lendee Name</h2>
            <p className="mt-2 text-sm text-[#5a6d9d]">
              Enter the lendee name and trigger backend cross-verification across linked records.
            </p>

            <form className="mt-5 space-y-4" onSubmit={handleNameSubmit}>
              <div className="rounded-2xl border border-[#c8d5f4] bg-[#f5f8ff] p-4">
                <label htmlFor="lendee-name" className="text-xs font-semibold uppercase tracking-[0.15em] text-[#5d74aa]">
                  Lendee Name
                </label>
                <input
                  id="lendee-name"
                  value={lendeeName}
                  onChange={(event) => setLendeeName(event.target.value)}
                  placeholder="Enter full legal name"
                  className="mt-2 w-full rounded-lg border border-[#cfdbf6] bg-white px-3 py-2 text-sm text-[#1b2644] outline-none ring-0 placeholder:text-[#8aa0cf] focus:border-[#9bb4ef]"
                />
                <p className="mt-2 text-xs text-[#5f75ab]">
                  Minimum 3 characters. Backend should resolve and validate all associated documents.
                </p>
              </div>

              <button
                type="submit"
                disabled={!canVerifyByName || isProcessing}
                className="w-full rounded-xl bg-[#2b66ea] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2150c4] disabled:cursor-not-allowed disabled:bg-[#9fb4ea]"
              >
                {isProcessing && mode === "lendee" ? "Cross-verifying..." : "Generate Report via Name"}
              </button>
            </form>
          </article>
        </section>

        {error && (
          <section className="rounded-3xl border border-[#fecaca] bg-[#fff1f1] p-4 shadow-[0_20px_40px_-28px_rgba(200,59,120,0.25)] sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c04343]">Error</p>
            <p className="mt-1 text-sm text-[#c04343]">{error}</p>
          </section>
        )}

        {hasReport && (
          <section className="rounded-3xl border border-[#d6dff3] bg-white p-4 shadow-[0_20px_40px_-28px_rgba(33,59,120,0.25)] sm:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5673b6]">Verification Complete</p>
            <p className="mt-1 text-sm text-[#415b92]">
              Source: {mode === "file" ? "Document Upload" : "Lendee Name"} | Input: {sourceLabel}
            </p>
          </section>
        )}

        {/* Loan Decision Graph - The Key Visual */}
        {analysisResult && (
          <LoanDecisionGraph
            riskScore={analysisResult.rules.risk_score}
            verdict={analysisResult.rules.verdict}
            totalCredits={analysisResult.rules.summary.total_credits}
            salaryVerified={analysisResult.rules.summary.salary_verified}
            flags={analysisResult.rules.reasons}
          />
        )}

        {analysisResult && <ReportsPrototype analysisResult={analysisResult} />}
      </div>
    </main>
  )
}
