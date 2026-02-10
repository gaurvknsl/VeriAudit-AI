"use client"

import { useRef } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    ref.current.style.setProperty("--mouse-x", `${x}px`)
    ref.current.style.setProperty("--mouse-y", `${y}px`)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={cn(
        "spotlight-card rounded-xl bg-card border border-border/60 p-6 backdrop-blur-sm",
        className
      )}
      whileHover={{ scale: 1.01, borderColor: "rgba(0, 255, 170, 0.2)" }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  )
}
