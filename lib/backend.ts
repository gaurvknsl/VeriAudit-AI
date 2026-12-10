import type { NextRequest } from "next/server"

type Endpoint = "/auth/google/start" | "/auth/google/callback" | "/auth/me" | "/auth/logout" | "/analyze"
const SESSION_COOKIE = "session_id"
const FLOW_COOKIE = "veriaudit_oauth_flow"

function requestHeaders(request: NextRequest, endpoint: Endpoint) {
  const headers = new Headers()
  const allowedCookies = endpoint === "/auth/google/callback"
    ? new Set([SESSION_COOKIE, FLOW_COOKIE])
    : new Set([SESSION_COOKIE])
  const cookie = (request.headers.get("cookie") ?? "").split(";")
    .map((part) => part.trim())
    .filter((part) => allowedCookies.has(part.split("=", 1)[0]))
    .join("; ")
  if (cookie) headers.set("cookie", cookie)
  const contentType = request.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)
  return headers
}

export async function backendRequest(request: NextRequest, endpoint: Endpoint) {
  const config = process.env.BACKEND_URL ?? "http://127.0.0.1:8000"
  const url = new URL(endpoint, config)
  if (endpoint === "/auth/google/start" || endpoint === "/auth/google/callback") {
    url.search = request.nextUrl.search
  }
  const init: RequestInit & { duplex?: "half" } = {
    method: endpoint === "/analyze" || endpoint === "/auth/logout" ? "POST" : "GET",
    cache: "no-store",
    redirect: "manual",
    headers: requestHeaders(request, endpoint),
    signal: AbortSignal.timeout(endpoint === "/analyze" ? 120_000 : 25_000),
  }
  if (init.method === "POST" && request.body) {
    init.body = request.body
    init.duplex = "half"
  }
  return fetch(url, init)
}

export async function relayBackend(request: NextRequest, endpoint: Endpoint) {
  try {
    const publicOrigin = new URL(process.env.APP_URL ?? request.nextUrl.origin).origin
    if (request.method === "POST" && request.headers.get("origin") !== publicOrigin) {
      return Response.json({ detail: "An upload or sign-out must come from the VeriAudit site." }, { status: 403 })
    }

    const upstream = await backendRequest(request, endpoint)
    const headers = new Headers({ "Cache-Control": "no-store" })
    const contentType = upstream.headers.get("content-type")
    if (contentType) headers.set("content-type", contentType)
    const location = upstream.headers.get("location")
    if (location && (endpoint === "/auth/google/start" || endpoint === "/auth/google/callback")) {
      const target = new URL(location, publicOrigin)
      const google = endpoint === "/auth/google/start"
        && target.origin === "https://accounts.google.com"
        && target.pathname === "/o/oauth2/v2/auth"
      if (target.origin !== publicOrigin && !google) {
        return Response.json({ detail: "Invalid sign-in destination." }, { status: 502, headers })
      }
      headers.set("location", target.href)
      headers.set("referrer-policy", "no-referrer")
    }

    if (endpoint.startsWith("/auth/")) {
      for (const cookie of upstream.headers.getSetCookie()) {
        const name = cookie.split("=", 1)[0]
        if (name === SESSION_COOKIE || name === FLOW_COOKIE) headers.append("set-cookie", cookie)
      }
    }
    return new Response(upstream.body, { status: upstream.status, headers })
  } catch {
    return Response.json(
      { detail: "VeriAudit could not reach its server. Please try again." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    )
  }
}
