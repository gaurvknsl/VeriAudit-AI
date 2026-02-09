"use client"

import { useRouter } from "next/navigation"

export function BackButton() {
  const router = useRouter()

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="fixed left-6 top-6 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-card/60 text-foreground backdrop-blur-md transition-colors hover:border-primary/40"
      aria-label="Go back"
    >
      <span className="text-base leading-none">←</span>
    </button>
  )
}
