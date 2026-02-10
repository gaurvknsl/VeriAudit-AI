import { NextRequest, NextResponse } from "next/server"
import {
  SESSION_COOKIE_NAME,
  OAUTH_NEXT_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  createSession,
  sanitizeNextPath,
  upsertGoogleUser,
} from "@/lib/auth-session"

type GoogleTokenResponse = {
  access_token?: string
  id_token?: string
  error?: string
}

type GoogleTokenInfo = {
  iss?: string
  aud?: string
  sub?: string
  email?: string
  email_verified?: string
  name?: string
  picture?: string
}

function callbackRedirect(origin: string, params: Record<string, string>) {
  const url = new URL("/auth/callback", origin)
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value)
  }
  return url
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")
  const error = request.nextUrl.searchParams.get("error")
  const state = request.nextUrl.searchParams.get("state")
  const storedState = request.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value
  const nextPath = sanitizeNextPath(request.cookies.get(OAUTH_NEXT_COOKIE_NAME)?.value)

  if (error) {
    const response = NextResponse.redirect(
      callbackRedirect(request.nextUrl.origin, { error })
    )
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    return response
  }

  if (!code) {
    const response = NextResponse.redirect(
      callbackRedirect(request.nextUrl.origin, { error: "missing_code" })
    )
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    return response
  }

  if (!state || !storedState || state !== storedState) {
    const response = NextResponse.redirect(
      callbackRedirect(request.nextUrl.origin, { error: "invalid_state" })
    )
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    return response
  }

  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const appUrl = process.env.APP_URL || request.nextUrl.origin

  if (!clientId || !clientSecret) {
    const response = NextResponse.redirect(
      callbackRedirect(request.nextUrl.origin, { error: "oauth_not_configured" })
    )
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    return response
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${appUrl}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  })

  if (!tokenRes.ok) {
    const response = NextResponse.redirect(
      callbackRedirect(request.nextUrl.origin, { error: "token_exchange_failed" })
    )
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    return response
  }

  const tokens = (await tokenRes.json()) as GoogleTokenResponse
  if (!tokens.id_token) {
    const response = NextResponse.redirect(
      callbackRedirect(request.nextUrl.origin, { error: "missing_id_token" })
    )
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    return response
  }

  const tokenInfoRes = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(tokens.id_token)}`,
    { cache: "no-store" }
  )
  if (!tokenInfoRes.ok) {
    const response = NextResponse.redirect(
      callbackRedirect(request.nextUrl.origin, { error: "token_verification_failed" })
    )
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    return response
  }

  const info = (await tokenInfoRes.json()) as GoogleTokenInfo
  const validIssuer = info.iss === "accounts.google.com" || info.iss === "https://accounts.google.com"
  const validAudience = info.aud === clientId
  const verifiedEmail = info.email_verified === "true"

  if (!validIssuer || !validAudience || !verifiedEmail || !info.email || !info.sub) {
    const response = NextResponse.redirect(
      callbackRedirect(request.nextUrl.origin, { error: "invalid_google_claims" })
    )
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
    response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)
    return response
  }

  const user = upsertGoogleUser({
    email: info.email,
    name: info.name,
    picture: info.picture,
    sub: info.sub,
  })

  const sessionToken = createSession(user.id)
  const response = NextResponse.redirect(
    callbackRedirect(request.nextUrl.origin, {
      success: "1",
      next: nextPath,
    })
  )

  response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  })
  response.cookies.delete(OAUTH_STATE_COOKIE_NAME)
  response.cookies.delete(OAUTH_NEXT_COOKIE_NAME)

  return response
}
