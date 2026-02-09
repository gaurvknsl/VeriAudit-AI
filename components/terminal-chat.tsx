"use client"

import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, Terminal } from "lucide-react"

interface Message {
  role: "user" | "ai"
  text: string
}

const AI_RESPONSES: Record<string, string> = {
  default:
    "> ANALYSIS: Found 3 transactions exceeding $10,000 threshold.\n> FLAG: Wire transfer #4721 ($47,200) on 03/15 — no matching invoice.\n> FLAG: Duplicate vendor payment detected on lines 142-144.\n> RISK_LEVEL: MODERATE (72/100)",
  income:
    "> INCOME_VERIFY: Declared salary $8,500/mo\n> BANK_CREDIT: $8,420/mo (avg 6 months)\n> MATCH_RATE: 99.1% — within acceptable variance.\n> STATUS: VERIFIED",
  fraud:
    "> SCAN: Document metadata shows 3 edit sessions.\n> ALERT: Font inconsistency detected on page 2, line 34.\n> ALERT: PDF creation timestamp does not match declared date.\n> RISK_LEVEL: HIGH (34/100)",
}

function TypedText({ text, speed = 12 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState("")
  const indexRef = useRef(0)

  useEffect(() => {
    indexRef.current = 0
    setDisplayed("")
    const interval = setInterval(() => {
      indexRef.current++
      setDisplayed(text.slice(0, indexRef.current))
      if (indexRef.current >= text.length) clearInterval(interval)
    }, speed)
    return () => clearInterval(interval)
  }, [text, speed])

  return (
    <span>
      {displayed}
      {displayed.length < text.length && (
        <span className="inline-block w-1.5 h-3.5 bg-primary ml-0.5 animate-pulse" />
      )}
    </span>
  )
}

export function TerminalChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [query, setQuery] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = () => {
    if (!query.trim()) return
    const q = query.toLowerCase()
    let responseKey = "default"
    if (q.includes("income") || q.includes("salary")) responseKey = "income"
    if (q.includes("fraud") || q.includes("fake") || q.includes("edit")) responseKey = "fraud"

    setMessages((prev) => [
      ...prev,
      { role: "user", text: query },
      { role: "ai", text: AI_RESPONSES[responseKey] },
    ])
    setQuery("")
  }

  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 60, opacity: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      className="w-full max-w-3xl mx-auto rounded-2xl bg-card/40 backdrop-blur-3xl border border-white/5 overflow-hidden"
    >
      {/* Header bar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 bg-card/60">
        <Terminal className="h-3.5 w-3.5 text-primary" />
        <span className="text-[11px] font-mono text-muted-foreground tracking-wider uppercase">
          veriaudit forensic terminal
        </span>
        <div className="ml-auto flex gap-1.5">
          <div className="h-2 w-2 rounded-full bg-destructive/60" />
          <div className="h-2 w-2 rounded-full bg-yellow-500/60" />
          <div className="h-2 w-2 rounded-full bg-primary/60" />
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="h-[180px] overflow-y-auto p-4 flex flex-col gap-3 font-mono text-xs leading-relaxed"
      >
        {messages.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-muted-foreground/40">
            <span className="italic">
              {'>"'} Ask about flagged transactions, income verification, or document
              authenticity...{'"'}
            </span>
          </div>
        )}
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={
                msg.role === "user"
                  ? "text-foreground/80 pl-2 border-l-2 border-primary/30"
                  : "text-primary/90 whitespace-pre-wrap"
              }
            >
              {msg.role === "user" ? (
                <span>
                  <span className="text-muted-foreground">$ </span>
                  {msg.text}
                </span>
              ) : (
                <TypedText text={msg.text} />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 px-4 py-3 border-t border-white/5 bg-card/30">
        <span className="text-primary text-xs font-mono">$</span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Query the document..."
          className="flex-1 bg-transparent text-xs font-mono text-foreground placeholder:text-muted-foreground/30 focus:outline-none"
        />
        <button
          onClick={handleSend}
          disabled={!query.trim()}
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors disabled:opacity-30"
          aria-label="Send query"
        >
          <Send className="h-3 w-3" />
        </button>
      </div>
    </motion.div>
  )
}
