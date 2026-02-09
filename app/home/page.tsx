"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence, useInView, useScroll, useTransform } from "framer-motion"
import { MagneticButton } from "@/components/magnetic-button"

const ParticlesBg = dynamic(
  () => import("@/components/particles-bg").then((mod) => mod.ParticlesBg),
  { ssr: false }
)

/* ───────── DATA ───────── */
const extractedFields = [
  { label: "Salary", value: "\u20B91,20,000 /mo" },
  { label: "Employer", value: "TechCorp India Pvt Ltd" },
  { label: "Account No", value: "XXXX-XXXX-4829" },
  { label: "Pay Period", value: "Oct 2024" },
  { label: "Deductions", value: "\u20B918,400" },
  { label: "Net Pay", value: "\u20B91,01,600" },
]

const mismatchDetails = [
  { row: "Oct 12", credit: "\u20B935,000", expected: "\u20B91,01,600" },
  { row: "Oct 26", credit: "\u20B928,000", expected: "\u20B91,01,600" },
  { row: "Nov 10", credit: "\u20B940,000", expected: "\u20B91,01,600" },
]

const documentLines = [
  { text: "SALARY SLIP - Q4 2024", highlight: false },
  { text: "Employee: Rajesh Kumar Sharma", highlight: false },
  { text: "Designation: Senior Software Engineer", highlight: false },
  { text: "Department: Product Engineering", highlight: false },
  { text: "", highlight: false },
  { text: "Basic Pay:        \u20B960,000.00", highlight: false },
  { text: "HRA:              \u20B924,000.00", highlight: false },
  { text: "Special Allow:    \u20B936,000.00", highlight: false },
  { text: "────────────────────────────────", highlight: false },
  { text: "Gross Salary:    \u20B91,20,000.00", highlight: true },
  { text: "PF Deduction:    \u20B97,200.00", highlight: false },
  { text: "Prof Tax:        \u20B9200.00", highlight: false },
  { text: "TDS:             \u20B911,000.00", highlight: false },
  { text: "────────────────────────────────", highlight: false },
  { text: "Net Pay:         \u20B91,01,600.00", highlight: true },
  { text: "", highlight: false },
  { text: "Bank: HDFC Bank, Acc: XXXX4829", highlight: true },
  { text: "Verified by: HR Dept", highlight: false },
]

/* ───────── FADE IN VARIANTS ───────── */
const fadeUp = {
  hidden: { opacity: 0, y: 80 },
  visible: { opacity: 1, y: 0 },
}

const fadeRight = {
  hidden: { opacity: 0, x: 120 },
  visible: { opacity: 1, x: 0 },
}

/* ───────── SECTION 1: COSMIC INGESTION ───────── */
function CosmicHero({
  onFileDrop,
}: {
  onFileDrop: (f: File) => void
}) {
  const [dragging, setDragging] = useState(false)
  const [imploded, setImploded] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(true)
  }, [])
  const handleDragLeave = useCallback(() => setDragging(false), [])
  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      const f = e.dataTransfer.files[0]
      if (f) {
        setImploded(true)
        setTimeout(() => onFileDrop(f), 800)
      }
    },
    [onFileDrop]
  )
  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0]
      if (f) {
        setImploded(true)
        setTimeout(() => onFileDrop(f), 800)
      }
    },
    [onFileDrop]
  )

  return (
    <section
      className="relative h-screen flex flex-col items-center justify-center overflow-hidden"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      <AnimatePresence>
        {dragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex items-center justify-center border-2 border-dashed border-electric-purple/40 bg-electric-purple/5 backdrop-blur-sm"
          >
            <span className="text-lg font-mono text-electric-purple tracking-widest">
              RELEASE TO ANALYZE
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mesh Gradient Orb */}
      <motion.div
        className="relative z-10"
        animate={
          imploded
            ? { scale: 0, opacity: 0, filter: "blur(30px)" }
            : { scale: dragging ? 1.2 : 1, opacity: 1, filter: "blur(0px)" }
        }
        transition={
          imploded
            ? { duration: 0.6, ease: "easeIn" }
            : { type: "spring", stiffness: 100, damping: 15 }
        }
      >
        <div className="mesh-orb w-72 h-72 md:w-96 md:h-96 opacity-80 blur-sm" />
        <div className="absolute inset-0 mesh-orb w-72 h-72 md:w-96 md:h-96 opacity-40 blur-3xl scale-150" />
      </motion.div>

      {/* Title */}
      <motion.div
        className="relative z-10 mt-10 text-center"
        animate={imploded ? { opacity: 0, y: -40 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-5xl md:text-8xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-electric-purple via-electric-pink to-electric-cyan bg-clip-text text-transparent">
            DROP EVIDENCE
          </span>
        </h1>
        <p className="text-lg md:text-xl font-mono text-muted-foreground/50 mt-4 tracking-widest">
          TO ANALYZE
        </p>
      </motion.div>

      {/* Upload button */}
      <motion.label
        className="relative z-10 mt-8"
        data-cursor-hover
        animate={imploded ? { opacity: 0, scale: 0.8 } : { opacity: 1, scale: 1 }}
      >
        <input
          type="file"
          onChange={handleFileInput}
          className="sr-only"
          accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.csv,.tiff"
        />
        <div className="glass-card px-8 py-3 rounded-full flex items-center gap-3 hover:border-electric-purple/30 transition-all">
          <span className="text-sm font-mono text-muted-foreground/70 tracking-widest uppercase">
            or choose a file
          </span>
        </div>
      </motion.label>

      {/* Scroll hint */}
      {imploded && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="absolute bottom-10 z-10 flex flex-col items-center gap-2"
        >
          <span className="text-xs font-mono text-muted-foreground/40 tracking-widest">
            SCROLL DOWN
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-5 h-8 rounded-full border border-electric-purple/30 flex items-start justify-center pt-1.5"
          >
            <div className="w-1 h-2 rounded-full bg-electric-purple/60" />
          </motion.div>
        </motion.div>
      )}
    </section>
  )
}

/* ───────── WIDGET A: DOCUMENT SCAN ───────── */
function DocumentScanWidget() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="float-widget"
    >
      <div
        className="glass-card rounded-2xl p-1 max-w-lg mx-auto"
        style={{ transform: "perspective(1200px) rotateY(-4deg) rotateX(2deg)" }}
      >
        {/* Header */}
        <div className="flex items-center gap-2 px-4 py-2 border-b border-white/5">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
          </div>
          <span className="text-[10px] font-mono text-muted-foreground/40 ml-2">
            salary_slip_q4.pdf
          </span>
        </div>
        {/* Document content with laser */}
        <div className="relative p-4 font-mono text-[11px] leading-relaxed text-foreground/70 overflow-hidden">
          {/* Laser beam */}
          {isInView && (
            <div
              className="laser-beam absolute left-0 right-0 h-[2px] z-10"
              style={{
                background:
                  "linear-gradient(90deg, transparent, #ec4899, #a855f7, transparent)",
                boxShadow: "0 0 20px 4px rgba(236, 72, 153, 0.3)",
              }}
            />
          )}
          {documentLines.map((line, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 py-0.5 ${
                line.highlight
                  ? "text-electric-purple font-semibold"
                  : ""
              }`}
            >
              <span className="text-muted-foreground/20 w-4 text-right select-none text-[9px]">
                {i + 1}
              </span>
              <span>{line.text || "\u00A0"}</span>
              {line.highlight && (
                <span className="ml-auto text-[8px] text-electric-pink/60 tracking-widest">
                  FLAGGED
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

/* ───────── WIDGET B: EXTRACTION PILLS ───────── */
function ExtractionWidget() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
      className="float-widget-slow"
    >
      <div className="max-w-md mx-auto text-center mb-8">
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-electric-purple to-electric-cyan bg-clip-text text-transparent">
            The Truth
          </span>
        </h3>
        <p className="text-xs font-mono text-muted-foreground/40 mt-2 tracking-widest">
          EXTRACTED ENTITIES
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3 max-w-2xl mx-auto">
        {extractedFields.map((field, i) => (
          <motion.div
            key={field.label}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={isInView ? { opacity: 1, scale: 1, y: 0 } : {}}
            transition={{ delay: 0.2 + i * 0.08, duration: 0.5 }}
            className="glass-card rounded-full px-5 py-2.5 flex items-center gap-3"
            style={{
              boxShadow: "0 0 30px rgba(168, 85, 247, 0.06), inset 0 0 20px rgba(168, 85, 247, 0.03)",
            }}
          >
            <span className="text-[10px] font-mono text-muted-foreground/50 uppercase tracking-wider">
              {field.label}
            </span>
            <span className="text-sm font-mono font-semibold text-foreground/90">
              {field.value}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

/* ───────── WIDGET C: THE CONFLICT CRYSTAL ───────── */
function ConflictCrystal() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const [shattered, setShattered] = useState(false)

  return (
    <motion.div
      ref={ref}
      variants={fadeRight}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="float-widget-fast"
    >
      <div className="max-w-3xl mx-auto">
        {!shattered ? (
          <motion.div
            className="relative mx-auto max-w-xl p-8 rounded-2xl overflow-hidden"
            data-cursor-hover
            onClick={() => setShattered(true)}
            whileHover={{ scale: 1.02 }}
            style={{
              background: "linear-gradient(135deg, rgba(239,68,68,0.12), rgba(236,72,153,0.08), rgba(168,85,247,0.06))",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              clipPath: "polygon(8% 0%, 100% 0%, 92% 100%, 0% 100%)",
            }}
          >
            {/* Jagged glow */}
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background: "radial-gradient(ellipse at center, rgba(239,68,68,0.2), transparent 70%)",
              }}
            />
            <div className="relative z-10 text-center">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-3xl md:text-4xl font-bold tracking-tight text-red-400 mb-3"
              >
                MISMATCH DETECTED
              </motion.div>
              <p className="text-sm font-mono text-red-300/70 leading-relaxed">
                Bank Credits {'<'} Claimed Income
              </p>
              <p className="text-xs font-mono text-muted-foreground/30 mt-4 tracking-widest">
                CLICK TO EXAMINE TRANSACTIONS
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-xl"
          >
            <div className="text-center mb-6">
              <span className="text-xs font-mono text-red-400/60 tracking-widest">
                TRANSACTION BREAKDOWN
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {mismatchDetails.map((row, i) => (
                <motion.div
                  key={row.row}
                  initial={{ opacity: 0, x: 50 + i * 30, y: -20 - i * 10, rotate: -5 + i * 3 }}
                  animate={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                  transition={{ delay: i * 0.12, duration: 0.5, type: "spring" }}
                  className="glass-card rounded-xl p-4 flex items-center justify-between"
                  style={{ borderColor: "rgba(239, 68, 68, 0.15)" }}
                >
                  <span className="text-sm font-mono text-foreground/70">{row.row}</span>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="text-[9px] font-mono text-muted-foreground/40 block">Credit</span>
                      <span className="text-sm font-mono font-bold text-red-400">{row.credit}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] font-mono text-muted-foreground/40 block">Expected</span>
                      <span className="text-sm font-mono font-bold text-electric-purple">{row.expected}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <button
              onClick={() => setShattered(false)}
              className="mx-auto block mt-4 text-[10px] font-mono text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors tracking-widest"
              data-cursor-hover
            >
              COLLAPSE
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

/* ───────── SECTION 3: THE VERDICT ───────── */
function VerdictSection() {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: "-150px" })
  const [score, setScore] = useState(0)
  const router = useRouter()

  useEffect(() => {
    if (!isInView) return
    let current = 0
    const target = 34
    const interval = setInterval(() => {
      current += 1
      setScore(current)
      if (current >= target) clearInterval(interval)
    }, 30)
    return () => clearInterval(interval)
  }, [isInView])

  const circumference = 2 * Math.PI * 100
  const offset = circumference - (score / 100) * circumference

  return (
    <motion.section
      ref={ref}
      className="min-h-screen flex flex-col items-center justify-center gap-10 px-6"
    >
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <p className="text-xs font-mono text-muted-foreground/40 tracking-widest text-center mb-6">
          FINAL VERDICT
        </p>

        {/* Trust Score Ring */}
        <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto">
          <svg
            viewBox="0 0 220 220"
            className="w-full h-full -rotate-90"
          >
            {/* Background ring */}
            <circle
              cx="110"
              cy="110"
              r="100"
              fill="none"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="8"
            />
            {/* Score arc */}
            <circle
              cx="110"
              cy="110"
              r="100"
              fill="none"
              stroke="url(#scoreGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 0.05s linear" }}
            />
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="50%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
          {/* Score number */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-6xl md:text-7xl font-bold tabular-nums bg-gradient-to-b from-foreground to-foreground/50 bg-clip-text text-transparent">
              {score}
            </span>
            <span className="text-xs font-mono text-muted-foreground/40 tracking-widest mt-1">
              TRUST SCORE
            </span>
            <span className="text-xs font-mono text-red-400/70 tracking-wider mt-1">
              HIGH RISK
            </span>
          </div>
        </div>
      </motion.div>

      {/* Action buttons */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="flex flex-col sm:flex-row items-center gap-4"
      >
        <MagneticButton
          className="px-10 py-4 rounded-xl font-mono text-sm tracking-widest text-white/90 uppercase"
          style={{
            background: "linear-gradient(135deg, #22c55e, #06b6d4)",
            boxShadow: "0 0 30px rgba(34, 197, 94, 0.15)",
          }}
          data-cursor-hover
          onClick={() => router.push("/decision/approved")}
        >
          Approve Loan
        </MagneticButton>
        <MagneticButton
          className="px-10 py-4 rounded-xl font-mono text-sm tracking-widest text-white/90 uppercase"
          style={{
            background: "linear-gradient(135deg, #ef4444, #f97316)",
            boxShadow: "0 0 30px rgba(239, 68, 68, 0.15)",
          }}
          data-cursor-hover
          onClick={() => router.push("/decision/rejected")}
        >
          Reject Fraud
        </MagneticButton>
      </motion.div>

      <motion.p
        variants={fadeUp}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="text-[10px] font-mono text-muted-foreground/20 tracking-widest text-center max-w-md"
      >
        VeriAudit AI Forensic Engine v2.1 - All decisions are auditor-assisted
      </motion.p>
    </motion.section>
  )
}

/* ───────── MAIN PAGE ───────── */
export default function VeriAuditPage() {
  const [hasFile, setHasFile] = useState(false)

  const handleFileDrop = useCallback((f: File) => {
    setHasFile(true)
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [])

  return (
    <main className="relative">
      <ParticlesBg speed={0.5} />
      <div className="fixed right-6 top-6 z-30">
        <Link
          href="/dashboard"
          className="rounded-full border border-border/60 bg-card/60 px-4 py-2 text-xs text-foreground backdrop-blur-md transition-colors hover:border-primary/40"
        >
          Dashboard
        </Link>
      </div>

      {/* Section 1: Cosmic Ingestion */}
      <CosmicHero onFileDrop={handleFileDrop} />

      {/* Sections 2 & 3: only visible after file drop */}
      {hasFile && (
        <>
          {/* Section 2: Widget Reveal */}
          <section className="relative min-h-screen flex flex-col justify-center gap-28 py-32 px-6">
            <div className="text-center mb-4">
              <motion.p
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                viewport={{ once: true }}
                className="text-xs font-mono text-muted-foreground/30 tracking-[0.4em] uppercase"
              >
                Evidence Analysis
              </motion.p>
            </div>

            {/* Widget A: Document Scan */}
            <DocumentScanWidget />

            {/* Widget B: Extraction Pills */}
            <ExtractionWidget />

            {/* Widget C: Conflict Crystal */}
            <ConflictCrystal />
          </section>

          {/* Section 3: The Verdict */}
          <VerdictSection />
        </>
      )}
    </main>
  )
}
