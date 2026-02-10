import { NextRequest, NextResponse } from "next/server"
import { getUserBySessionToken, SESSION_COOKIE_NAME } from "@/lib/auth-session"

export async function GET(request: NextRequest) {
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const user = getUserBySessionToken(sessionToken)
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 })
  }
  return NextResponse.json({ user })
}
