"use client"

import { motion } from "framer-motion"

export function ScanningBeam() {
  return (
    <motion.div
      className="fixed inset-x-0 z-30 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="absolute left-0 right-0 h-[2px]"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(0,255,170,0) 10%, rgba(0,255,170,0.8) 50%, rgba(0,255,170,0) 90%, transparent 100%)",
          boxShadow: "0 0 20px 4px rgba(0,255,170,0.3), 0 0 60px 8px rgba(0,255,170,0.1)",
        }}
        animate={{
          top: ["0%", "100%", "0%"],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </motion.div>
  )
}
