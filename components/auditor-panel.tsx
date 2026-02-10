"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ShieldAlert, ShieldCheck, Pencil, X, Check, AlertTriangle, ArrowRight } from "lucide-react"
import { MagneticButton } from "@/components/magnetic-button"
import { SpotlightCard } from "@/components/spotlight-card"

interface Anomaly {
  id: number
  field: string
  declared: string
  found: string
  severity: "critical" | "warning"
  resolved: boolean
  overrideValue?: string
}

const initialAnomalies: Anomaly[] = [
  {
    id: 1,
    field: "Monthly Income",
    declared: "\u20b91,20,000",
    found: "\u20b985,000",
    severity: "critical",
    resolved: false,
  },
  {
    id: 2,
    field: "Employer Name",
    declared: "Acme Corp Pvt Ltd",
    found: "Acme Corp",
    severity: "warning",
    resolved: false,
  },
  {
    id: 3,
    field: "Account Number",
    declared: "XXXX-4721",
    found: "XXXX-4721",
    severity: "warning",
    resolved: true,
  },
]

export function AuditorPanel() {
  const [anomalies, setAnomalies] = useState<Anomaly[]>(initialAnomalies)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValue, setEditValue] = useState("")

  const unresolvedCount = anomalies.filter((a) => !a.resolved).length

  const handleAcceptRisk = (id: number) => {
    setAnomalies((prev) =>
      prev.map((a) => (a.id === id ? { ...a, resolved: true } : a))
    )
  }

  const handleStartOverride = (id: number) => {
    setEditingId(id)
    const anomaly = anomalies.find((a) => a.id === id)
    setEditValue(anomaly?.found || "")
  }

  const handleConfirmOverride = (id: number) => {
    setAnomalies((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, resolved: true, overrideValue: editValue } : a
      )
    )
    setEditingId(null)
    setEditValue("")
  }

  const handleCancelOverride = () => {
    setEditingId(null)
    setEditValue("")
  }

  return (
    <motion.div
      initial={{ x: 80, opacity: 0, filter: "blur(12px)" }}
      animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
      transition={{ type: "spring", stiffness: 160, damping: 22 }}
      className="h-full rounded-2xl bg-card/20 backdrop-blur-3xl border border-white/5 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-card/40">
        <ShieldAlert className="h-3.5 w-3.5 text-destructive" />
        <span className="text-[11px] font-mono tracking-wider text-muted-foreground uppercase">
          {"Auditor's Verdict"}
        </span>
        <div className="ml-auto">
          {unresolvedCount > 0 ? (
            <span className="text-[10px] font-mono text-destructive">
              {unresolvedCount} pending
            </span>
          ) : (
            <span className="text-[10px] font-mono text-primary flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> All resolved
            </span>
          )}
        </div>
      </div>

      {/* Anomaly list */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
        <AnimatePresence>
          {anomalies.map((anomaly, i) => (
            <motion.div
              key={anomaly.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.12 }}
            >
              <SpotlightCard
                className={`flex flex-col gap-3 ${
                  anomaly.resolved ? "opacity-60" : ""
                }`}
              >
                {/* Anomaly header */}
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className={`h-3.5 w-3.5 shrink-0 ${
                      anomaly.severity === "critical"
                        ? "text-destructive"
                        : "text-yellow-500"
                    }`}
                  />
                  <span className="text-[11px] font-mono font-bold text-foreground">
                    {anomaly.field}
                  </span>
                  {anomaly.resolved && (
                    <span className="ml-auto text-[9px] font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                      {anomaly.overrideValue ? "CORRECTED" : "ACCEPTED"}
                    </span>
                  )}
                </div>

                {/* Values comparison */}
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <div className="flex-1 rounded bg-secondary/50 px-2 py-1.5 border border-border/40">
                    <span className="text-muted-foreground block text-[9px] mb-0.5">Declared</span>
                    <span className="text-foreground">{anomaly.declared}</span>
                  </div>
                  <ArrowRight className="h-3 w-3 text-muted-foreground/40 shrink-0" />
                  <div
                    className={`flex-1 rounded px-2 py-1.5 border ${
                      anomaly.declared !== anomaly.found
                        ? "bg-destructive/5 border-destructive/20"
                        : "bg-primary/5 border-primary/20"
                    }`}
                  >
                    <span className="text-muted-foreground block text-[9px] mb-0.5">Found</span>
                    <span className="text-foreground">
                      {anomaly.overrideValue || anomaly.found}
                    </span>
                  </div>
                </div>

                {/* Override input */}
                <AnimatePresence>
                  {editingId === anomaly.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleConfirmOverride(anomaly.id)
                          }
                          className="flex-1 bg-secondary/50 border border-primary/20 rounded px-2 py-1.5 text-[11px] font-mono text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary/40"
                          placeholder="Enter correct value..."
                          autoFocus
                        />
                        <button
                          onClick={() => handleConfirmOverride(anomaly.id)}
                          className="h-7 w-7 flex items-center justify-center rounded bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                          aria-label="Confirm override"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <button
                          onClick={handleCancelOverride}
                          className="h-7 w-7 flex items-center justify-center rounded bg-secondary/60 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Cancel override"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Action buttons */}
                {!anomaly.resolved && editingId !== anomaly.id && (
                  <div className="flex items-center gap-2 mt-1">
                    <MagneticButton
                      onClick={() => handleAcceptRisk(anomaly.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-[10px] font-mono font-bold tracking-wider hover:bg-destructive/20 transition-colors"
                    >
                      <ShieldAlert className="h-3 w-3" />
                      ACCEPT RISK
                    </MagneticButton>
                    <MagneticButton
                      onClick={() => handleStartOverride(anomaly.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#00d4ff]/10 border border-[#00d4ff]/20 text-[#00d4ff] text-[10px] font-mono font-bold tracking-wider hover:bg-[#00d4ff]/20 transition-colors"
                    >
                      <Pencil className="h-3 w-3" />
                      OVERRIDE
                    </MagneticButton>
                  </div>
                )}
              </SpotlightCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Footer summary */}
      <div className="px-4 py-3 border-t border-white/5 bg-card/30">
        <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground">
          <span>{anomalies.length} anomalies found</span>
          <span className={unresolvedCount === 0 ? "text-primary" : "text-destructive"}>
            {unresolvedCount === 0 ? "Ready to submit" : `${unresolvedCount} require action`}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
