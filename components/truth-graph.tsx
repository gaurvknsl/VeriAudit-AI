"use client"

import { motion } from "framer-motion"
import { TrendingUp, AlertTriangle, ShieldCheck, Activity } from "lucide-react"
import { SpotlightCard } from "@/components/spotlight-card"

function RadialGauge({ score }: { score: number }) {
  const radius = 36
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const color = score >= 70 ? "#00ffaa" : score >= 40 ? "#ffaa00" : "#ff3c3c"

  return (
    <div className="relative flex items-center justify-center">
      <svg width="90" height="90" viewBox="0 0 90 90" className="-rotate-90">
        <circle cx="45" cy="45" r={radius} fill="none" stroke="hsl(215,25%,12%)" strokeWidth="5" />
        <motion.circle
          cx="45"
          cy="45"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-xl font-bold font-mono" style={{ color }}>
          {score}
        </span>
        <span className="text-[8px] font-mono text-muted-foreground uppercase">/100</span>
      </div>
    </div>
  )
}

const cardVariants = {
  hidden: { opacity: 0, y: 30, filter: "blur(10px)", rotateY: -5 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    rotateY: 0,
    transition: {
      type: "spring",
      stiffness: 160,
      damping: 20,
      delay: 0.2 + i * 0.15,
    },
  }),
  exit: { opacity: 0, scale: 0.9, filter: "blur(8px)" },
}

export function TruthGraph() {
  return (
    <motion.div
      initial={{ x: 80, opacity: 0, filter: "blur(12px)" }}
      animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
      exit={{ x: 80, opacity: 0, filter: "blur(12px)" }}
      transition={{ type: "spring", stiffness: 180, damping: 22 }}
      className="h-full flex flex-col gap-3"
      style={{ perspective: "800px" }}
    >
      {/* Income Card */}
      <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible" exit="exit">
        <SpotlightCard className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-3.5 w-3.5 text-primary" />
              <span className="text-[10px] font-mono tracking-wider text-muted-foreground uppercase">
                Income Verification
              </span>
            </div>
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-muted-foreground">Declared</span>
            <span className="text-foreground font-bold">$8,500/mo</span>
          </div>
          <div className="h-px bg-white/5" />
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-muted-foreground">Bank Credit</span>
            <span className="text-primary font-bold">$8,420/mo</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span className="text-[10px] font-mono text-primary">Match: 99.1%</span>
          </div>
        </SpotlightCard>
      </motion.div>

      {/* Risk Card */}
      <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible" exit="exit">
        <SpotlightCard className="flex flex-col gap-3 items-center">
          <div className="flex items-center gap-2 self-start">
            <AlertTriangle className="h-3.5 w-3.5 text-yellow-500" />
            <span className="text-[10px] font-mono tracking-wider text-muted-foreground uppercase">
              Risk Assessment
            </span>
          </div>
          <RadialGauge score={72} />
          <span className="text-[10px] font-mono text-yellow-500/80">MODERATE RISK</span>
        </SpotlightCard>
      </motion.div>

      {/* Anomaly Card */}
      <motion.div custom={2} variants={cardVariants} initial="hidden" animate="visible" exit="exit">
        <SpotlightCard className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-destructive" />
            <span className="text-[10px] font-mono tracking-wider text-muted-foreground uppercase">
              Anomalies Detected
            </span>
          </div>
          {[
            { label: "Duplicate vendor payment", severity: "high" },
            { label: "Wire transfer without invoice", severity: "high" },
            { label: "Font inconsistency on pg. 2", severity: "medium" },
          ].map((a, i) => (
            <div
              key={i}
              className="flex items-center gap-2 text-[11px] font-mono py-1 px-2 rounded bg-destructive/5 border border-destructive/10"
            >
              <div
                className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                  a.severity === "high" ? "bg-destructive" : "bg-yellow-500"
                }`}
              />
              <span className="text-foreground/70">{a.label}</span>
            </div>
          ))}
        </SpotlightCard>
      </motion.div>
    </motion.div>
  )
}
