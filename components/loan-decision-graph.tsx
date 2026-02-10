"use client"

import { motion } from "framer-motion"
import { ShieldCheck, ShieldX, TrendingUp, TrendingDown } from "lucide-react"

interface LoanDecisionGraphProps {
  riskScore: number
  verdict: string
  totalCredits?: number
  salaryVerified?: boolean
  flags?: string[]
}

export function LoanDecisionGraph({
  riskScore,
  verdict,
  totalCredits = 0,
  salaryVerified = false,
  flags = [],
}: LoanDecisionGraphProps) {
  // Threshold: 0-30 = Safe (Green), >30 = Danger (Red)
  const THRESHOLD = 30
  const isSafe = riskScore <= THRESHOLD
  const recommendation = isSafe ? "APPROVE" : "REJECT"

  // Calculate gauge angle (0-180 degrees for semicircle)
  const angle = (riskScore / 100) * 180

  // Colors
  const safeColor = "#10b981" // green-500
  const dangerColor = "#ef4444" // red-500
  const currentColor = isSafe ? safeColor : dangerColor

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-3xl border border-[#d6dff3] bg-white p-6 shadow-[0_20px_40px_-30px_rgba(33,59,120,0.35)]"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa]">
            Loan Decision Analysis
          </p>
          <h2 className="mt-1 text-xl font-semibold text-[#1b2644]">
            Risk Assessment
          </h2>
        </div>
        <div
          className={`flex items-center gap-2 rounded-full px-4 py-2 ${
            isSafe
              ? "bg-[#e8f8ef] text-[#18875a]"
              : "bg-[#fff1f1] text-[#c04343]"
          }`}
        >
          {isSafe ? (
            <ShieldCheck className="h-4 w-4" />
          ) : (
            <ShieldX className="h-4 w-4" />
          )}
          <span className="text-xs font-semibold">{verdict}</span>
        </div>
      </div>

      {/* Gauge Chart */}
      <div className="flex flex-col items-center py-6">
        <div className="relative w-64 h-32">
          {/* Background arc */}
          <svg viewBox="0 0 200 100" className="w-full h-full">
            {/* Safe zone (0-30) - Green */}
            <path
              d="M 10 100 A 90 90 0 0 1 64 19"
              fill="none"
              stroke={safeColor}
              strokeWidth="16"
              strokeLinecap="round"
              opacity="0.3"
            />
            {/* Danger zone (30-100) - Red */}
            <path
              d="M 64 19 A 90 90 0 0 1 190 100"
              fill="none"
              stroke={dangerColor}
              strokeWidth="16"
              strokeLinecap="round"
              opacity="0.3"
            />

            {/* Active indicator */}
            <motion.circle
              cx="100"
              cy="100"
              r="8"
              fill={currentColor}
              initial={{ rotate: -90 }}
              animate={{ rotate: angle - 90 }}
              transition={{ duration: 1, ease: "easeOut" }}
              style={{
                transformOrigin: "100px 100px",
                filter: `drop-shadow(0 0 8px ${currentColor})`,
              }}
              transform={`translate(${
                90 * Math.cos(((angle - 90) * Math.PI) / 180)
              } ${90 * Math.sin(((angle - 90) * Math.PI) / 180)})`}
            />

            {/* Center text */}
            <text
              x="100"
              y="75"
              textAnchor="middle"
              className="text-4xl font-bold"
              fill={currentColor}
            >
              {riskScore}
            </text>
            <text
              x="100"
              y="92"
              textAnchor="middle"
              className="text-xs"
              fill="#5d74aa"
            >
              / 100
            </text>
          </svg>

          {/* Labels */}
          <div className="absolute -bottom-2 left-0 text-xs text-[#18875a] font-semibold">
            0
          </div>
          <div className="absolute -bottom-2 left-1/4 text-xs text-[#5d74aa]">
            Safe
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-xs text-[#f59e0b] font-semibold">
            30
          </div>
          <div className="absolute -bottom-2 right-1/4 text-xs text-[#5d74aa]">
            Risk
          </div>
          <div className="absolute -bottom-2 right-0 text-xs text-[#c04343] font-semibold">
            100
          </div>
        </div>

        {/* Threshold indicator */}
        <div className="mt-6 flex gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#10b981]" />
            <span className="text-[#5a6d9d]">Safe Zone (0-30)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ef4444]" />
            <span className="text-[#5a6d9d]">Danger Zone (31-100)</span>
          </div>
        </div>
      </div>

      {/* Recommendation Banner */}
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
        className={`mt-4 rounded-2xl p-4 text-center ${
          isSafe
            ? "bg-gradient-to-r from-[#e8f8ef] to-[#d1fae5] border border-[#10b981]/20"
            : "bg-gradient-to-r from-[#fff1f1] to-[#fee2e2] border border-[#ef4444]/20"
        }`}
      >
        <p className="text-sm font-semibold text-[#5d74aa] mb-1">
          Recommendation
        </p>
        <p
          className={`text-2xl font-bold ${
            isSafe ? "text-[#18875a]" : "text-[#c04343]"
          }`}
        >
          {recommendation === "APPROVE"
            ? "✅ LOAN APPROVAL RECOMMENDED"
            : "❌ LOAN APPROVAL NOT ADVISED"}
        </p>
      </motion.div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-xl bg-[#f5f8ff] p-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#18875a]" />
            <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">
              Total Credits
            </p>
          </div>
          <p className="mt-2 text-xl font-semibold text-[#1b2644]">
            ₹{totalCredits.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-xl bg-[#f5f8ff] p-4">
          <div className="flex items-center gap-2">
            {salaryVerified ? (
              <ShieldCheck className="h-4 w-4 text-[#18875a]" />
            ) : (
              <ShieldX className="h-4 w-4 text-[#f59e0b]" />
            )}
            <p className="text-xs uppercase tracking-[0.12em] text-[#5d74aa]">
              Salary Status
            </p>
          </div>
          <p
            className={`mt-2 text-xl font-semibold ${
              salaryVerified ? "text-[#18875a]" : "text-[#f59e0b]"
            }`}
          >
            {salaryVerified ? "Verified" : "Not Detected"}
          </p>
        </div>
      </div>

      {/* Flags/Warnings */}
      {flags.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5d74aa] mb-3">
            Risk Flags Detected
          </p>
          <div className="space-y-2">
            {flags.map((flag, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className={`rounded-lg p-3 text-sm ${
                  flag.includes("🚨")
                    ? "bg-[#fff1f1] text-[#c04343]"
                    : "bg-[#fffbeb] text-[#b45309]"
                }`}
              >
                {flag}
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
