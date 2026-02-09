import { NextRequest, NextResponse } from "next/server"
import {
  OAUTH_NEXT_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  sanitizeNextPath,
} from "@/lib/auth-session"

export async function GET(request: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const appUrl = process.env.APP_URL || request.nextUrl.origin
  const nextPath = sanitizeNextPath(request.nextUrl.searchParams.get("next"))

  if (!clientId) {
    const fallback = new URL("/auth/callback", request.nextUrl.origin)
    fallback.searchParams.set("error", "missing_google_client_id")
    return NextResponse.redirect(fallback)
  }

  const state = crypto.randomUUID()
  const redirectUri = `${appUrl}/api/auth/google/callback`
  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth")
  authUrl.searchParams.set("client_id", clientId)
  authUrl.searchParams.set("redirect_uri", redirectUri)
  authUrl.searchParams.set("response_type", "code")
  authUrl.searchParams.set("scope", "openid email profile")
  authUrl.searchParams.set("state", state)
  authUrl.searchParams.set("prompt", "select_account")

  const response = NextResponse.redirect(authUrl)
  response.cookies.set(OAUTH_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  })
  response.cookies.set(OAUTH_NEXT_COOKIE_NAME, nextPath, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  })
  return response
}
