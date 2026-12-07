/**
 * Session lifetime shared by the auth provider, the axios refresh and the
 * timeout guard.
 *
 * The server owns the absolute deadline. The browser only stores the last
 * activity time, keyed by the session's start so a stale timestamp from a
 * previous login can never extend a new one.
 */

export type SessionInfo = {
  /** ISO timestamp of when the session began. */
  startedAt: string
  /** ISO timestamp of the server's absolute session deadline. */
  expiresAt: string
  idleTimeoutMinutes: number
}

const ACTIVITY_PREFIX = "chrysolyte.last-activity:"

let session: SessionInfo | null = null
const listeners = new Set<(session: SessionInfo | null) => void>()

function notify() {
  listeners.forEach((listener) => listener(session))
}

export function getSession() {
  return session
}

export function setSession(next: SessionInfo | null) {
  if (session?.startedAt && session.startedAt !== next?.startedAt) {
    removeLastActivity(session.startedAt)
  }
  session = next
  notify()
}

export function clearSession() {
  if (session) removeLastActivity(session.startedAt)
  session = null
  notify()
}

export function subscribeSession(listener: (session: SessionInfo | null) => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Reads the session fields from a login / refresh response body. */
export function parseSessionInfo(data: unknown): SessionInfo | null {
  if (!data || typeof data !== "object") return null
  const body = data as Record<string, unknown>
  const startedAt = body.session_started_at ?? body.sessionStartedAt
  const expiresAt = body.session_expires_at ?? body.sessionExpiresAt
  const idleRaw = body.idle_timeout_minutes ?? body.idleTimeoutMinutes

  if (typeof startedAt !== "string" || typeof expiresAt !== "string") {
    return null
  }
  const idleTimeoutMinutes = Number(idleRaw)
  const startedMs = Date.parse(startedAt)
  const expiresMs = Date.parse(expiresAt)
  if (
    !Number.isFinite(idleTimeoutMinutes) ||
    idleTimeoutMinutes <= 0 ||
    Number.isNaN(startedMs) ||
    Number.isNaN(expiresMs)
  ) {
    return null
  }

  // Normalise the offset so the activity key stays the same if the server
  // serialises the same instant as +03:00 on one response and Z on another.
  return {
    startedAt: new Date(startedMs).toISOString(),
    expiresAt: new Date(expiresMs).toISOString(),
    idleTimeoutMinutes,
  }
}

function activityKey(startedAt: string) {
  return `${ACTIVITY_PREFIX}${startedAt}`
}

export function readLastActivity(startedAt: string): number | null {
  try {
    const raw = window.localStorage.getItem(activityKey(startedAt))
    const value = raw === null ? NaN : Number(raw)
    return Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

export function writeLastActivity(startedAt: string, at = Date.now()) {
  try {
    window.localStorage.setItem(activityKey(startedAt), String(at))
  } catch {
    // Private browsing or a full quota: the timer still works in memory.
  }
}

export function removeLastActivity(startedAt: string) {
  try {
    window.localStorage.removeItem(activityKey(startedAt))
  } catch {
    // Nothing to clean up.
  }
}

export function isSessionExpired(
  value: SessionInfo,
  now = Date.now()
): boolean {
  return now >= Date.parse(value.expiresAt)
}

/** Whether the stored activity is older than the idle window. */
export function isIdleExpired(value: SessionInfo, now = Date.now()): boolean {
  const lastActivity = readLastActivity(value.startedAt)
  if (lastActivity === null) return false
  return now - lastActivity >= value.idleTimeoutMinutes * 60_000
}
