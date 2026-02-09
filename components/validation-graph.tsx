"use client"

import { motion } from "framer-motion"
import { FileText, Landmark, AlertTriangle, ArrowRight } from "lucide-react"

interface NodeData {
  id: string
  label: string
  value: string
  icon: typeof FileText
  x: number
  y: number
  color: string
}

const nodes: NodeData[] = [
  { id: "salary", label: "Salary Slip", value: "Net Pay: \u20b91,20,000", icon: FileText, x: 60, y: 80, color: "#00d4ff" },
  { id: "bank", label: "Bank Statement", value: "Credit: \u20b985,000", icon: Landmark, x: 340, y: 80, color: "#00d4ff" },
  { id: "itr", label: "ITR Filed", value: "Annual: \u20b914,40,000", icon: FileText, x: 60, y: 240, color: "#00ffaa" },
  { id: "form16", label: "Form 16", value: "TDS: \u20b91,20,000", icon: FileText, x: 340, y: 240, color: "#00ffaa" },
]

interface EdgeData {
  from: string
  to: string
  label: string
  status: "mismatch" | "match"
}

const edges: EdgeData[] = [
  { from: "salary", to: "bank", label: "MISMATCH DETECTED", status: "mismatch" },
  { from: "itr", to: "form16", label: "VERIFIED MATCH", status: "match" },
  { from: "salary", to: "itr", label: "CROSS-REF OK", status: "match" },
]

function GraphNode({ node, index }: { node: NodeData; index: number }) {
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 + index * 0.15, type: "spring", stiffness: 200, damping: 20 }}
    >
      {/* Glow */}
      <circle cx={node.x + 40} cy={node.y + 30} r="35" fill={node.color} opacity="0.06" />
      {/* Node box */}
      <foreignObject x={node.x} y={node.y} width="160" height="70" className="overflow-visible">
        <div
          className="h-full rounded-lg border bg-card/60 backdrop-blur-xl p-3 flex flex-col gap-1"
          style={{ borderColor: `${node.color}30` }}
        >
          <div className="flex items-center gap-1.5">
            <node.icon className="h-3 w-3 shrink-0" style={{ color: node.color }} />
            <span className="text-[10px] font-mono tracking-wider text-foreground/80 truncate">{node.label}</span>
          </div>
          <span className="text-[11px] font-mono font-bold text-foreground">{node.value}</span>
        </div>
      </foreignObject>
    </motion.g>
  )
}

function getNodeCenter(id: string): { x: number; y: number } {
  const node = nodes.find((n) => n.id === id)
  if (!node) return { x: 0, y: 0 }
  return { x: node.x + 80, y: node.y + 35 }
}

export function ValidationGraph() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="h-full rounded-2xl bg-card/20 backdrop-blur-3xl border border-white/5 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-card/40">
        <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
        <span className="text-[11px] font-mono tracking-wider text-muted-foreground uppercase">
          Cross-Document Validation
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
          <span className="text-[10px] font-mono text-destructive">1 Mismatch</span>
        </div>
      </div>

      {/* Graph SVG */}
      <div className="flex-1 relative p-2">
        <svg viewBox="0 0 500 340" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
          <defs>
            {/* Mismatch pulse gradient */}
            <linearGradient id="mismatchGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff3c3c" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#ff3c3c" stopOpacity="1" />
              <stop offset="100%" stopColor="#ff3c3c" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="matchGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00ffaa" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#00ffaa" stopOpacity="0.4" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Edges */}
          {edges.map((edge, i) => {
            const from = getNodeCenter(edge.from)
            const to = getNodeCenter(edge.to)
            const mx = (from.x + to.x) / 2
            const my = (from.y + to.y) / 2
            const isMismatch = edge.status === "mismatch"

            return (
              <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + i * 0.2 }}>
                {/* Edge line */}
                <motion.line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isMismatch ? "url(#mismatchGrad)" : "url(#matchGrad)"}
                  strokeWidth={isMismatch ? 3 : 1.5}
                  strokeDasharray={isMismatch ? "none" : "6 4"}
                  filter={isMismatch ? "url(#glow)" : undefined}
                />
                {/* Animated pulse on mismatch line */}
                {isMismatch && (
                  <motion.circle
                    r="4"
                    fill="#ff3c3c"
                    filter="url(#glow)"
                    animate={{
                      cx: [from.x, to.x],
                      cy: [from.y, to.y],
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                )}
                {/* Edge label */}
                <foreignObject x={mx - 70} y={my - 12} width="140" height="24">
                  <div
                    className={`text-center text-[9px] font-mono font-bold tracking-wider py-0.5 px-2 rounded ${
                      isMismatch
                        ? "text-destructive bg-destructive/10 border border-destructive/20"
                        : "text-primary/70 bg-primary/5 border border-primary/10"
                    }`}
                  >
                    {edge.label}
                  </div>
                </foreignObject>
              </motion.g>
            )
          })}

          {/* Nodes */}
          {nodes.map((node, i) => (
            <GraphNode key={node.id} node={node} index={i} />
          ))}
        </svg>
      </div>
    </motion.div>
  )
}
