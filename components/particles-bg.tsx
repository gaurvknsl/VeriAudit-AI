"use client"

import { useEffect, useRef } from "react"

interface Star {
  x: number
  y: number
  z: number
  size: number
  color: string
}

const COLORS = [
  "168, 85, 247",  // purple
  "236, 72, 153",  // pink
  "6, 182, 212",   // cyan
  "255, 255, 255", // white
]

export function ParticlesBg({ speed = 1 }: { speed?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scrollRef = useRef(0)

  useEffect(() => {
    const onScroll = () => { scrollRef.current = window.scrollY }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    let animationId: number
    const stars: Star[] = []
    const COUNT = 60 // Reduced from 120

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener("resize", resize)

    for (let i = 0; i < COUNT; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 4,
        z: Math.random(),
        size: Math.random() * 2 + 0.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const scroll = scrollRef.current

      // Draw stars
      for (const s of stars) {
        const parallax = 0.3 + s.z * 0.7
        const y = (s.y - scroll * parallax * speed) % (canvas.height * 4)
        const drawY = y < 0 ? y + canvas.height * 4 : y

        if (drawY > canvas.height + 10 || drawY < -10) continue

        const alpha = 0.15 + s.z * 0.35
        ctx.beginPath()
        ctx.arc(s.x, drawY, s.size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${s.color}, ${alpha})`
        ctx.fill()
      }

      // Optimized connections with reduced distance
      const maxDist = 80 // Reduced from 100
      const maxDistSq = maxDist * maxDist

      for (let i = 0; i < stars.length; i++) {
        const si = stars[i]
        const yi = ((si.y - scroll * (0.3 + si.z * 0.7) * speed) % (canvas.height * 4))
        if (yi > canvas.height + 10 || yi < -10) continue

        for (let j = i + 1; j < stars.length; j++) {
          const sj = stars[j]
          const yj = ((sj.y - scroll * (0.3 + sj.z * 0.7) * speed) % (canvas.height * 4))
          if (yj > canvas.height + 10 || yj < -10) continue

          const dx = si.x - sj.x
          const dy = yi - yj
          const distSq = dx * dx + dy * dy

          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq)
            ctx.beginPath()
            ctx.moveTo(si.x, yi)
            ctx.lineTo(sj.x, yj)
            ctx.strokeStyle = `rgba(168, 85, 247, ${0.04 * (1 - dist / maxDist)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }

      animationId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener("resize", resize)
    }
  }, [speed])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0, willChange: "transform" }}
      aria-hidden="true"
    />
  )
}
