import { NextRequest, NextResponse } from "next/server"
import { backendRequest } from "@/lib/backend"

export async function proxy(request: NextRequest) {
  if (request.cookies.has("session_id")) {
    try {
      // Only the cookie is sent; the browser never receives the backend URL.
      const session = await backendRequest(request, "/auth/me")
      if (session.ok) return NextResponse.next()
      if (session.status !== 401) {
        return new NextResponse("VeriAudit sign-in is temporarily unavailable.", { status: 503 })
      }
    } catch {
      return new NextResponse("VeriAudit sign-in is temporarily unavailable.", { status: 503 })
    }
  }

  const authUrl = new URL("/auth", request.url)
  authUrl.searchParams.set("next", request.nextUrl.pathname)
  const response = NextResponse.redirect(authUrl)
  response.headers.set("Cache-Control", "no-store")
  return response
}

export const config = {
  matcher: ["/home/:path*", "/dashboard/:path*", "/decision/:path*"],
}
