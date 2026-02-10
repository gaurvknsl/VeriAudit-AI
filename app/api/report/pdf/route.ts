import { NextResponse } from "next/server"

function escapePdfText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
}

function buildSimplePdf(lines: string[]) {
  const textCommands: string[] = [
    "BT",
    "/F1 18 Tf",
    "50 760 Td",
    `(${escapePdfText(lines[0] || "VeriAudit Lending Report")}) Tj`,
    "/F1 11 Tf",
  ]

  for (let i = 1; i < lines.length; i += 1) {
    textCommands.push(`0 -18 Td (${escapePdfText(lines[i])}) Tj`)
  }
  textCommands.push("ET")

  const contentStream = textCommands.join("\n")
  const objects: string[] = []
  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj")
  objects.push("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj")
  objects.push(
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj"
  )
  objects.push("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj")
  objects.push(
    `5 0 obj\n<< /Length ${Buffer.byteLength(contentStream, "utf8")} >>\nstream\n${contentStream}\nendstream\nendobj`
  )

  const header = "%PDF-1.4\n"
  let body = ""
  const offsets: number[] = [0]

  for (const obj of objects) {
    offsets.push(Buffer.byteLength(header + body, "utf8"))
    body += `${obj}\n`
  }

  const xrefStart = Buffer.byteLength(header + body, "utf8")
  let xref = `xref\n0 ${objects.length + 1}\n`
  xref += "0000000000 65535 f \n"
  for (let i = 1; i < offsets.length; i += 1) {
    xref += `${offsets[i].toString().padStart(10, "0")} 00000 n \n`
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  return Buffer.from(header + body + xref + trailer, "utf8")
}

export async function GET() {
  const now = new Date()
  const lines = [
    "VeriAudit Lending Report",
    `Generated: ${now.toISOString()}`,
    "",
    "Top Summary",
    "- Monthly Income: INR 86,000",
    "- Monthly Expenses: INR 61,500",
    "- Savings Rate: 28.5%",
    "- Net Cash Flow: +INR 24,500",
    "- Outstanding Dues: INR 3.8L",
    "- Risk Level: High",
    "",
    "Lending Readiness",
    "- Score: 56/100",
    "- Key concerns: EMI burden above threshold, payment delays",
    "- Positive signal: Emergency buffer above 3 months",
  ]

  const pdfBuffer = buildSimplePdf(lines)
  const filename = `veriaudit-report-${now.toISOString().slice(0, 10)}.pdf`

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "Content-Length": String(pdfBuffer.byteLength),
    },
  })
}
