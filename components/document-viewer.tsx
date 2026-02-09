"use client"

import { motion } from "framer-motion"
import { FileText, AlertTriangle, CheckCircle2, Hash } from "lucide-react"

interface DocumentViewerProps {
  fileName: string
  fileSize: number
}

const mockLines = [
  { line: 1, text: "INCOME STATEMENT - Q4 2024", flagged: false },
  { line: 2, text: "Company: Acme Financial Corp.", flagged: false },
  { line: 3, text: "Period: Oct 1 - Dec 31, 2024", flagged: false },
  { line: 4, text: "", flagged: false },
  { line: 5, text: "Revenue", flagged: false },
  { line: 6, text: "  Product Sales ......... $1,247,500", flagged: false },
  { line: 7, text: "  Service Revenue ....... $  892,300", flagged: false },
  { line: 8, text: "  Consulting Fees ....... $  340,000", flagged: true },
  { line: 9, text: "  Total Revenue ......... $2,479,800", flagged: false },
  { line: 10, text: "", flagged: false },
  { line: 11, text: "Expenses", flagged: false },
  { line: 12, text: "  Payroll ............... $  687,400", flagged: false },
  { line: 13, text: "  Vendor Payments ....... $  412,200", flagged: true },
  { line: 14, text: "  Vendor Payments ....... $  412,200", flagged: true },
  { line: 15, text: "  Office & Utilities .... $   89,100", flagged: false },
  { line: 16, text: "  Wire Transfer #4721 ... $   47,200", flagged: true },
  { line: 17, text: "  Total Expenses ........ $1,648,100", flagged: false },
  { line: 18, text: "", flagged: false },
  { line: 19, text: "Net Income .............. $  831,700", flagged: false },
]

export function DocumentViewer({ fileName, fileSize }: DocumentViewerProps) {
  return (
    <motion.div
      initial={{ x: -80, opacity: 0, filter: "blur(12px)" }}
      animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
      exit={{ x: -80, opacity: 0, filter: "blur(12px)" }}
      transition={{ type: "spring", stiffness: 180, damping: 22 }}
      className="h-full rounded-2xl bg-card/30 backdrop-blur-3xl border border-white/5 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5 bg-card/50">
        <FileText className="h-4 w-4 text-primary" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono text-foreground truncate">{fileName}</p>
          <p className="text-[10px] font-mono text-muted-foreground">
            {(fileSize / 1024).toFixed(1)} KB
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-primary">
          <CheckCircle2 className="h-3 w-3" />
          Parsed
        </div>
      </div>

      {/* Document lines */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed">
        {mockLines.map((line) => (
          <motion.div
            key={line.line}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: line.line * 0.03 }}
            className={`flex gap-3 py-0.5 px-2 rounded ${
              line.flagged
                ? "bg-destructive/8 border-l-2 border-destructive/40"
                : "border-l-2 border-transparent"
            }`}
          >
            <span className="text-muted-foreground/30 w-5 text-right select-none shrink-0">
              {line.line}
            </span>
            <span
              className={
                line.flagged ? "text-destructive/90" : "text-foreground/70"
              }
            >
              {line.text || "\u00A0"}
            </span>
            {line.flagged && (
              <AlertTriangle className="h-3 w-3 text-destructive/60 shrink-0 mt-0.5" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Footer stats */}
      <div className="flex items-center gap-4 px-4 py-2.5 border-t border-white/5 text-[10px] font-mono text-muted-foreground">
        <div className="flex items-center gap-1">
          <Hash className="h-3 w-3" />
          19 lines
        </div>
        <div className="flex items-center gap-1">
          <AlertTriangle className="h-3 w-3 text-destructive/60" />
          4 flags
        </div>
      </div>
    </motion.div>
  )
}
