import type { Metadata, Viewport } from "next"
import { Space_Grotesk, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { CustomCursor } from "@/components/custom-cursor"
import { BackButton } from "@/components/back-button"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "VeriAudit | Forensic Document Intelligence",
  description:
    "AI-powered forensic workbench for analyzing unstructured financial documents.",
}

export const viewport: Viewport = {
  themeColor: "#0a0612",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} font-sans antialiased bg-background text-foreground`}
      >
        <div className="noise-overlay" aria-hidden="true" />
        <CustomCursor />
        <BackButton />
        {children}
      </body>
    </html>
  )
}
