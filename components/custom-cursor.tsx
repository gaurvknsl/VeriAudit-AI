"use client"

import { useEffect, useState, useRef } from "react"

export function CustomCursor() {
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)
  const cursorRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const mousePos = useRef({ x: 0, y: 0 })
  const ringPos = useRef({ x: 0, y: 0 })
  const rafId = useRef<number | undefined>()

  useEffect(() => {
    const move = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY }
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

    window.addEventListener("mousemove", move, { passive: true })
    window.addEventListener("mouseover", checkHover, { passive: true })
    document.addEventListener("mouseleave", leave)
    document.addEventListener("mouseenter", enter)

    return () => {
      window.removeEventListener("mousemove", move)
      window.removeEventListener("mouseover", checkHover)
      document.removeEventListener("mouseleave", leave)
      document.removeEventListener("mouseenter", enter)
      if (rafId.current) cancelAnimationFrame(rafId.current)
    }
  }, [visible])

  useEffect(() => {
    const animate = () => {
      if (cursorRef.current && ringRef.current) {
        // Cursor dot follows instantly
        const x = mousePos.current.x
        const y = mousePos.current.y

        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`

        // Ring has smooth trailing animation with fast lerp
        ringPos.current.x += (x - ringPos.current.x) * 0.35
        ringPos.current.y += (y - ringPos.current.y) * 0.35
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`
      }
      rafId.current = requestAnimationFrame(animate)
    }

    if (visible) {
      rafId.current = requestAnimationFrame(animate)
    }

    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current)
    }
  }, [visible])

  if (!visible) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <div
        ref={ringRef}
        className="absolute rounded-full border transition-all duration-300"
        style={{
          width: hovering ? 56 : 36,
          height: hovering ? 56 : 36,
          borderColor: hovering ? "rgba(168, 85, 247, 0.6)" : "rgba(168, 85, 247, 0.25)",
          boxShadow: hovering
            ? "0 0 24px 6px rgba(168, 85, 247, 0.2), 0 0 60px 10px rgba(236, 72, 153, 0.08)"
            : "0 0 10px 2px rgba(168, 85, 247, 0.08)",
          willChange: "transform",
        }}
      />
      <div
        ref={cursorRef}
        className="absolute rounded-full"
        style={{
          width: 6,
          height: 6,
          background: "linear-gradient(135deg, #a855f7, #ec4899)",
          boxShadow: "0 0 10px 4px rgba(168, 85, 247, 0.4)",
          willChange: "transform",
        }}
      />
    </div>
  )
}
