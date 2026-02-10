import { NextRequest, NextResponse } from "next/server"
import { createSession, SESSION_COOKIE_NAME, upsertLocalUser } from "@/lib/auth-session"

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as
    | { email?: string; password?: string }
    | null
  const email = body?.email?.trim()
  const password = body?.password

  if (!email || !password) {
    return NextResponse.json({ error: "email_and_password_required" }, { status: 400 })
  }

  const user = upsertLocalUser({ email })
  const sessionToken = createSession(user.id)

  const response = NextResponse.json({ user })
  response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  })
  return response
}
