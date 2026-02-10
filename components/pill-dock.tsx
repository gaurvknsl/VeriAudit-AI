"use client"

import { useState } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { FlaskConical, LayoutDashboard, Sparkles, FileSearch, Github } from "lucide-react"
import Link from "next/link"

const items = [
  { icon: FlaskConical, label: "Workbench", href: "/" },
  { icon: LayoutDashboard, label: "Landing", href: "/landing" },
  { icon: FileSearch, label: "Docs", href: "#features" },
  { icon: Sparkles, label: "AI", href: "#ai-chat" },
  { icon: Github, label: "GitHub", href: "https://github.com" },
]

function DockItem({
  icon: Icon,
  label,
  href,
  mouseX,
}: {
  icon: typeof FlaskConical
  label: string
  href: string
  mouseX: ReturnType<typeof useMotionValue<number>>
}) {
  const ref = { current: null as HTMLDivElement | null }
  const distance = useMotionValue(0)

  const size = useSpring(useTransform(distance, [-150, 0, 150], [40, 56, 40]), {
    mass: 0.1,
    stiffness: 200,
    damping: 15,
  })

  const handleMouseMove = () => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const center = rect.left + rect.width / 2
    distance.set(mouseX.get() - center)
  }

  return (
    <motion.div
      ref={(el) => {
        ref.current = el
      }}
      onMouseMove={handleMouseMove}
      className="group relative flex items-center justify-center"
    >
      <Link href={href}>
        <motion.div
          style={{ width: size, height: size }}
          className="flex items-center justify-center rounded-xl bg-secondary/80 text-foreground backdrop-blur-md border border-border/50 hover:border-primary/40 hover:bg-secondary transition-colors"
        >
          <Icon className="h-5 w-5" />
        </motion.div>
      </Link>
      <div className="absolute -top-10 left-1/2 -translate-x-1/2 rounded-md bg-card px-2.5 py-1 text-xs font-mono text-foreground border border-border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        {label}
      </div>
    </motion.div>
  )
}

export function PillDock() {
  const mouseX = useMotionValue(Infinity)
  const [isVisible, setIsVisible] = useState(true)

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: isVisible ? 0 : 100, opacity: isVisible ? 1 : 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 25, delay: 0.5 }}
      onMouseMove={(e) => mouseX.set(e.pageX)}
      onMouseLeave={() => mouseX.set(Infinity)}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-end gap-2 rounded-2xl bg-card/60 backdrop-blur-xl border border-border/50 px-3 py-2 shadow-2xl"
      role="navigation"
      aria-label="Main navigation"
    >
      {items.map((item) => (
        <DockItem key={item.label} {...item} mouseX={mouseX} />
      ))}
    </motion.nav>
  )
}
