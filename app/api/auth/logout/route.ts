import { NextRequest, NextResponse } from "next/server"
import { clearSession, SESSION_COOKIE_NAME } from "@/lib/auth-session"

export async function POST(request: NextRequest) {
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value
  clearSession(sessionToken)

  const response = NextResponse.json({ ok: true })
  response.cookies.delete(SESSION_COOKIE_NAME)
  return response
}
