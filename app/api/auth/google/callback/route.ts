import type { NextRequest } from "next/server"
import { relayBackend } from "@/lib/backend"

export function GET(request: NextRequest) {
  return relayBackend(request, "/auth/google/callback")
}
