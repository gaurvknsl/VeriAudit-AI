"use client"

import { motion, AnimatePresence } from "framer-motion"
import { cn } from "@/lib/utils"

type OrbState = "idle" | "uploading" | "analyzing" | "safe" | "fraud" | "warning"

const orbConfig: Record<OrbState, { inner: string; outer: string; shadow: string }> = {
  idle: {
    inner: "bg-[#6478ff]/30",
    outer: "bg-[#6478ff]/10",
    shadow: "0 0 120px 60px rgba(100,120,255,0.12), 0 0 300px 120px rgba(100,120,255,0.05)",
  },
  uploading: {
    inner: "bg-primary/40",
    outer: "bg-primary/15",
    shadow: "0 0 150px 80px rgba(0,255,170,0.18), 0 0 400px 150px rgba(0,255,170,0.06)",
  },
  analyzing: {
    inner: "bg-primary/50",
    outer: "bg-primary/20",
    shadow: "0 0 180px 90px rgba(0,255,170,0.22), 0 0 450px 180px rgba(0,255,170,0.08)",
  },
  safe: {
    inner: "bg-primary/40",
    outer: "bg-primary/15",
    shadow: "0 0 120px 60px rgba(0,255,170,0.15), 0 0 300px 120px rgba(0,255,170,0.05)",
  },
  fraud: {
    inner: "bg-destructive/40",
    outer: "bg-destructive/15",
    shadow: "0 0 120px 60px rgba(255,60,60,0.15), 0 0 300px 120px rgba(255,60,60,0.05)",
  },
  warning: {
    inner: "bg-yellow-500/40",
    outer: "bg-yellow-500/15",
    shadow: "0 0 120px 60px rgba(255,180,0,0.15), 0 0 300px 120px rgba(255,180,0,0.05)",
  },
}

export function GlowingOrb({
  state = "idle",
  size = "lg",
  className = "",
}: {
  state?: OrbState
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
}) {
  const sizeMap = {
    sm: { outer: "h-32 w-32", core: "h-16 w-16", bright: "h-8 w-8" },
    md: { outer: "h-56 w-56", core: "h-28 w-28", bright: "h-14 w-14" },
    lg: { outer: "h-80 w-80", core: "h-40 w-40", bright: "h-20 w-20" },
    xl: { outer: "h-[28rem] w-[28rem]", core: "h-56 w-56", bright: "h-28 w-28" },
  }

  const { inner, outer, shadow } = orbConfig[state]
  const s = sizeMap[size]

  const isUploading = state === "uploading"
  const isAnalyzing = state === "analyzing"

  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      {/* Outer glow shell */}
      <motion.div
        className={cn("absolute rounded-full", s.outer, outer)}
        style={{ boxShadow: shadow }}
        animate={{
          scale: isUploading ? [1, 0.85, 1] : isAnalyzing ? [1, 1.15, 1] : [1, 1.05, 1],
          opacity: isUploading ? [0.8, 1, 0.8] : [0.4, 0.7, 0.4],
        }}
        transition={{
          duration: isUploading ? 0.8 : isAnalyzing ? 1.2 : 3.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      {/* Core orb */}
      <motion.div
        className={cn("rounded-full blur-xl", inner, s.core)}
        animate={{
          scale: isUploading ? [1, 0.7, 1] : [1, 1.1, 1],
        }}
        transition={{
          duration: isUploading ? 0.6 : 2.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      {/* Inner bright center */}
      <motion.div
        className={cn("absolute rounded-full blur-md", inner, s.bright)}
        style={{ opacity: 0.9 }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: isAnalyzing ? [0.6, 1, 0.6] : [0.7, 1, 0.7],
        }}
        transition={{
          duration: isAnalyzing ? 0.8 : 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      {/* Ring effect during uploading */}
      <AnimatePresence>
        {isUploading && (
          <motion.div
            className="absolute rounded-full border-2 border-primary/40"
            initial={{ width: 0, height: 0, opacity: 1 }}
            animate={{
              width: [0, 400],
              height: [0, 400],
              opacity: [0.8, 0],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
