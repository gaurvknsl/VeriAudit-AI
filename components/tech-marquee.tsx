"use client"

import { motion } from "framer-motion"

const techStack = [
  "Next.js",
  "FastAPI",
  "Backboard.io",
  "Tailwind CSS",
  "Framer Motion",
  "Python",
  "TypeScript",
  "Shadcn/UI",
  "Vercel",
  "OpenAI",
  "LangChain",
  "PostgreSQL",
]

function MarqueeItem({ name }: { name: string }) {
  return (
    <span className="mx-8 inline-flex items-center gap-2 text-2xl font-display font-bold text-transparent tracking-wide select-none"
      style={{
        WebkitTextStroke: "1px hsl(215, 20%, 25%)",
      }}
    >
      <span className="hover:text-primary transition-colors duration-300 cursor-default"
        style={{
          WebkitTextStroke: "1px hsl(215, 20%, 25%)",
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget
          el.style.WebkitTextStroke = "0px"
          el.style.color = "#00ffaa"
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget
          el.style.WebkitTextStroke = "1px hsl(215, 20%, 25%)"
          el.style.color = "transparent"
        }}
      >
        {name}
      </span>
      <span className="text-border/40 text-lg">/</span>
    </span>
  )
}

export function TechMarquee() {
  return (
    <section className="relative py-20 overflow-hidden border-t border-b border-border/30">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className="text-center text-xs font-mono tracking-[0.3em] uppercase text-muted-foreground mb-10"
      >
        Powered By
      </motion.p>
      <div className="flex overflow-hidden whitespace-nowrap">
        <div className="animate-marquee-left flex shrink-0">
          {techStack.map((tech) => (
            <MarqueeItem key={tech} name={tech} />
          ))}
          {techStack.map((tech) => (
            <MarqueeItem key={`dup-${tech}`} name={tech} />
          ))}
        </div>
        <div className="animate-marquee-left flex shrink-0" aria-hidden="true">
          {techStack.map((tech) => (
            <MarqueeItem key={`dup2-${tech}`} name={tech} />
          ))}
          {techStack.map((tech) => (
            <MarqueeItem key={`dup3-${tech}`} name={tech} />
          ))}
        </div>
      </div>
    </section>
  )
}
