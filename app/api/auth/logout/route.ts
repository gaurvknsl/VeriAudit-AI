import type { NextRequest } from "next/server"
import { relayBackend } from "@/lib/backend"

export function POST(request: NextRequest) {
  return relayBackend(request, "/auth/logout")
}
