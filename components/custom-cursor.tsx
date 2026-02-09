"use client"

import { useEffect, useState } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

export function CustomCursor() {
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const ringX = useSpring(mouseX, { stiffness: 150, damping: 20, mass: 0.5 })
  const ringY = useSpring(mouseY, { stiffness: 150, damping: 20, mass: 0.5 })

  useEffect(() => {
    const move = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
      if (!visible) setVisible(true)
    }
    const checkHover = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      setHovering(
        target.closest("a, button, label, input, textarea, [role='button'], [data-cursor-hover]") !== null
      )
    }
    const leave = () => setVisible(false)
    const enter = () => setVisible(true)

    window.addEventListener("mousemove", move)
    window.addEventListener("mouseover", checkHover)
    document.addEventListener("mouseleave", leave)
    document.addEventListener("mouseenter", enter)
    return () => {
      window.removeEventListener("mousemove", move)
      window.removeEventListener("mouseover", checkHover)
      document.removeEventListener("mouseleave", leave)
      document.removeEventListener("mouseenter", enter)
    }
  }, [mouseX, mouseY, visible])

  if (!visible) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <motion.div
        className="absolute rounded-full border"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
          width: hovering ? 56 : 36,
          height: hovering ? 56 : 36,
          borderColor: hovering ? "rgba(168, 85, 247, 0.6)" : "rgba(168, 85, 247, 0.25)",
          boxShadow: hovering
            ? "0 0 24px 6px rgba(168, 85, 247, 0.2), 0 0 60px 10px rgba(236, 72, 153, 0.08)"
            : "0 0 10px 2px rgba(168, 85, 247, 0.08)",
          transition: "width 0.3s, height 0.3s, border-color 0.3s, box-shadow 0.3s",
        }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
          width: 6,
          height: 6,
          background: "linear-gradient(135deg, #a855f7, #ec4899)",
          boxShadow: "0 0 10px 4px rgba(168, 85, 247, 0.4)",
        }}
      />
    </div>
  )
}
