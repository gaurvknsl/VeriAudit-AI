import { randomUUID } from "crypto"
import {
  OAUTH_NEXT_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/auth-constants"

export type AppUser = {
  id: string
  email: string
  name: string
  picture?: string
  provider: "google" | "local"
  providerUserId: string
  company?: string
}

type SessionRecord = {
  token: string
  userId: string
  createdAt: number
}

type AuthStore = {
  usersById: Map<string, AppUser>
  usersByProvider: Map<string, string>
  usersByEmail: Map<string, string>
  sessionsByToken: Map<string, SessionRecord>
}

function getStore(): AuthStore {
  const g = globalThis as typeof globalThis & { __VERIAUDIT_AUTH_STORE__?: AuthStore }
  if (!g.__VERIAUDIT_AUTH_STORE__) {
    g.__VERIAUDIT_AUTH_STORE__ = {
      usersById: new Map(),
      usersByProvider: new Map(),
      usersByEmail: new Map(),
      sessionsByToken: new Map(),
    }
  }
  return g.__VERIAUDIT_AUTH_STORE__
}

function providerKey(provider: AppUser["provider"], providerUserId: string) {
  return `${provider}:${providerUserId}`
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function upsertGoogleUser(input: {
  email: string
  name?: string
  picture?: string
  sub: string
}) {
  const store = getStore()
  const normalizedEmail = normalizeEmail(input.email)
  const key = providerKey("google", input.sub)
  const existingByProviderId = store.usersByProvider.get(key)

  if (existingByProviderId) {
    const existing = store.usersById.get(existingByProviderId)!
    existing.email = normalizedEmail
    existing.name = input.name?.trim() || existing.name
    existing.picture = input.picture || existing.picture
    store.usersByEmail.set(normalizedEmail, existing.id)
    return existing
  }

  const existingByEmailId = store.usersByEmail.get(normalizedEmail)
  if (existingByEmailId) {
    const existing = store.usersById.get(existingByEmailId)!
    existing.provider = "google"
    existing.providerUserId = input.sub
    existing.name = input.name?.trim() || existing.name
    existing.picture = input.picture || existing.picture
    store.usersByProvider.set(key, existing.id)
    return existing
  }

  const user: AppUser = {
    id: randomUUID(),
    email: normalizedEmail,
    name: input.name?.trim() || normalizedEmail.split("@")[0],
    picture: input.picture,
    provider: "google",
    providerUserId: input.sub,
  }

  store.usersById.set(user.id, user)
  store.usersByProvider.set(key, user.id)
  store.usersByEmail.set(user.email, user.id)
  return user
}

export function upsertLocalUser(input: {
  email: string
  name?: string
  company?: string
}) {
  const store = getStore()
  const normalizedEmail = normalizeEmail(input.email)
  const existingId = store.usersByEmail.get(normalizedEmail)

  if (existingId) {
    const existing = store.usersById.get(existingId)!
    existing.name = input.name?.trim() || existing.name
    existing.company = input.company || existing.company
    return existing
  }

  const user: AppUser = {
    id: randomUUID(),
    email: normalizedEmail,
    name: input.name?.trim() || normalizedEmail.split("@")[0],
    company: input.company,
    provider: "local",
    providerUserId: normalizedEmail,
  }

  store.usersById.set(user.id, user)
  store.usersByProvider.set(providerKey("local", user.providerUserId), user.id)
  store.usersByEmail.set(user.email, user.id)
  return user
}

export function createSession(userId: string) {
  const store = getStore()
  const token = randomUUID()
  store.sessionsByToken.set(token, { token, userId, createdAt: Date.now() })
  return token
}

export function getUserBySessionToken(token?: string) {
  if (!token) return null
  const store = getStore()
  const session = store.sessionsByToken.get(token)
  if (!session) return null
  return store.usersById.get(session.userId) || null
}

export function clearSession(token?: string) {
  if (!token) return
  getStore().sessionsByToken.delete(token)
}

export function sanitizeNextPath(nextPath: string | null | undefined) {
  if (!nextPath) return "/home"
  if (!nextPath.startsWith("/")) return "/home"
  if (nextPath.startsWith("//")) return "/home"
  return nextPath
}

export { SESSION_COOKIE_NAME, OAUTH_STATE_COOKIE_NAME, OAUTH_NEXT_COOKIE_NAME }
