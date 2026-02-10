import { NextRequest, NextResponse } from "next/server"
import { SESSION_COOKIE_NAME } from "@/lib/auth-constants"

export function middleware(request: NextRequest) {
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value
  if (sessionToken) return NextResponse.next()

  const authUrl = new URL("/auth", request.url)
  authUrl.searchParams.set("next", request.nextUrl.pathname)
  return NextResponse.redirect(authUrl)
}

export const config = {
  matcher: ["/home/:path*", "/dashboard/:path*", "/decision/:path*"],
}
