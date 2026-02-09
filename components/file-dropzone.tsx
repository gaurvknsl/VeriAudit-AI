"use client"

import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, FileText, FileSpreadsheet, Image, X, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileDropzoneProps {
  onFileAccepted: (file: File) => void
  isAnalyzing: boolean
}

const formatIcons = [
  { icon: FileText, label: "PDF", color: "#ff4444" },
  { icon: Image, label: "JPG/PNG", color: "#00d4ff" },
  { icon: FileSpreadsheet, label: "XLSX", color: "#00ffaa" },
  { icon: FileText, label: "CSV", color: "#ffaa00" },
]

export function FileDropzone({ onFileAccepted, isAnalyzing }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile) {
        setFile(droppedFile)
        onFileAccepted(droppedFile)
      }
    },
    [onFileAccepted]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0]
      if (selected) {
        setFile(selected)
        onFileAccepted(selected)
      }
    },
    [onFileAccepted]
  )

  const clearFile = () => setFile(null)

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center gap-2 mb-1">
        <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
        <h2 className="text-sm font-mono tracking-wider text-muted-foreground uppercase">
          Source Input
        </h2>
      </div>

      <motion.div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative flex-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors cursor-pointer min-h-[280px]",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border/60 bg-card/30 hover:border-primary/30 hover:bg-card/50"
        )}
        animate={isDragging ? { scale: 1.02 } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        {/* Scanning beam overlay when analyzing */}
        <AnimatePresence>
          {isAnalyzing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
            >
              <motion.div
                className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent"
                initial={{ top: 0 }}
                animate={{ top: "100%" }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <input
          type="file"
          onChange={handleFileInput}
          className="absolute inset-0 opacity-0 cursor-pointer"
          accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.csv,.tiff"
          aria-label="Upload financial document"
        />

        <AnimatePresence mode="wait">
          {file ? (
            <motion.div
              key="file-info"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center gap-3 text-center px-4"
            >
              {isAnalyzing ? (
                <Loader2 className="h-10 w-10 text-primary animate-spin" />
              ) : (
                <FileText className="h-10 w-10 text-primary" />
              )}
              <p className="text-sm font-medium text-foreground truncate max-w-[200px]">
                {file.name}
              </p>
              <p className="text-xs font-mono text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB
              </p>
              {!isAnalyzing && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    clearFile()
                  }}
                  className="mt-2 flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X className="h-3 w-3" />
                  Remove
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="dropzone-empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4 text-center px-4"
            >
              <motion.div
                animate={{ y: isDragging ? -8 : 0 }}
                className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/60 border border-border/40"
              >
                <Upload className="h-7 w-7 text-muted-foreground" />
              </motion.div>
              <div>
                <p className="text-sm font-medium text-foreground mb-1">
                  Drop document here
                </p>
                <p className="text-xs text-muted-foreground">
                  or click to browse
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Supported format icons */}
      <div className="flex items-center justify-center gap-4">
        {formatIcons.map((fmt) => (
          <div
            key={fmt.label}
            className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground/70"
          >
            <fmt.icon className="h-3.5 w-3.5" style={{ color: fmt.color }} />
            {fmt.label}
          </div>
        ))}
      </div>
    </div>
  )
}
