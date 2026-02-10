"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Search, ShieldAlert, GitCompareArrows, Brain, FileText, Zap } from "lucide-react"

const features = [
  {
    icon: Search,
    title: "Semantic Search",
    description:
      "Natural language queries across thousands of financial documents. Ask questions like 'Show me invoices with discrepancies above $10k' and get instant, accurate results.",
    color: "#00ffaa",
    tag: "NLP Engine",
  },
  {
    icon: ShieldAlert,
    title: "Fraud Detection",
    description:
      "AI-powered anomaly detection that flags suspicious patterns in real-time. Cross-references data points across documents to uncover hidden inconsistencies.",
    color: "#ff3c3c",
    tag: "Risk Analysis",
  },
  {
    icon: GitCompareArrows,
    title: "Cross-Referencing",
    description:
      "Automatically links related data across PDFs, spreadsheets, and scanned documents. Builds a knowledge graph of financial relationships.",
    color: "#6478ff",
    tag: "Data Linking",
  },
  {
    icon: Brain,
    title: "AI Understanding",
    description:
      "Goes beyond OCR to truly understand financial context. Recognizes tables, handwriting, stamps, and even partially damaged documents with 99.2% accuracy.",
    color: "#ffaa00",
    tag: "Backboard.io",
  },
  {
    icon: FileText,
    title: "200+ Formats",
    description:
      "Ingests PDFs, Excel, CSVs, JPGs, PNGs, TIFFs, and handwritten scans. No format is too complex for VeriAudit's document intelligence pipeline.",
    color: "#00d4ff",
    tag: "Universal Parser",
  },
  {
    icon: Zap,
    title: "Real-Time Processing",
    description:
      "Sub-second document analysis with streaming results. Watch as the AI extracts, classifies, and validates data in real-time.",
    color: "#c084fc",
    tag: "< 200ms",
  },
]

function FeatureCard({
  feature,
  index,
  progress,
}: {
  feature: (typeof features)[0]
  index: number
  progress: ReturnType<typeof useTransform<number, number>>
}) {
  const Icon = feature.icon

  return (
    <motion.div
      className="stack-card w-full max-w-3xl mx-auto"
      style={{
        zIndex: features.length - index,
        top: `calc(12vh + ${index * 30}px)`,
      }}
    >
      <motion.div
        className="rounded-2xl border border-border/60 bg-card/90 backdrop-blur-lg p-8 shadow-2xl"
        style={{
          scale: useTransform(
            progress,
            [index / features.length, (index + 1) / features.length],
            [0.95, 1]
          ),
        }}
      >
        <div className="flex items-start gap-6">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border/40"
            style={{ backgroundColor: `${feature.color}10` }}
          >
            <Icon className="h-7 w-7" style={{ color: feature.color }} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h3 className="text-xl font-semibold text-foreground font-display">
                {feature.title}
              </h3>
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-mono font-medium tracking-wider uppercase border"
                style={{
                  color: feature.color,
                  borderColor: `${feature.color}30`,
                  backgroundColor: `${feature.color}08`,
                }}
              >
                {feature.tag}
              </span>
            </div>
            <p className="text-muted-foreground leading-relaxed text-sm">
              {feature.description}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function StackingCards() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  })

  return (
    <section
      id="features"
      ref={containerRef}
      className="relative"
      style={{ height: `${100 + features.length * 40}vh` }}
    >
      <div className="sticky top-0 flex flex-col items-center pt-24 pb-12">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-xs font-mono tracking-[0.3em] uppercase text-primary mb-4"
        >
          Capabilities
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-foreground font-display text-center mb-16"
        >
          Intelligence Stack
        </motion.h2>
      </div>

      {features.map((feature, i) => (
        <FeatureCard
          key={feature.title}
          feature={feature}
          index={i}
          progress={scrollYProgress}
        />
      ))}
    </section>
  )
}
