"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  readLastActivity,
  writeLastActivity,
  type SessionInfo,
} from "@/lib/session"

/** Warn this long before the idle timeout. */
const IDLE_WARNING_MS = 2 * 60_000
/** Warn this long before the absolute session limit. */
const ABSOLUTE_WARNING_MS = 5 * 60_000
/** At most one activity write every 15 seconds. */
const ACTIVITY_THROTTLE_MS = 15_000

function formatRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, "0")}`
}

type SessionTimeoutGuardProps = {
  session: SessionInfo
  /** Called once when the idle or absolute deadline is reached. */
  onExpire: () => void
}

/**
 * Watches the idle clock and the server's absolute deadline. It records
 * activity against the session start, re-checks on tab visibility changes,
 * and warns before either limit. The absolute limit cannot be extended.
 */
export function SessionTimeoutGuard({
  session,
  onExpire,
}: SessionTimeoutGuardProps) {
  const [lastActivity, setLastActivity] = useState(
    () => readLastActivity(session.startedAt) ?? Date.now()
  )
  const [now, setNow] = useState(() => Date.now())
  const lastActivityRef = useRef(lastActivity)
  const lastWriteRef = useRef(lastActivity)
  const expiredRef = useRef(false)

  const expire = useCallback(() => {
    if (expiredRef.current) return
    expiredRef.current = true
    onExpire()
  }, [onExpire])

  const recordActivity = useCallback(
    (force = false) => {
      const current = Date.now()
      if (!force && current - lastWriteRef.current < ACTIVITY_THROTTLE_MS) {
        return
      }
      lastWriteRef.current = current
      lastActivityRef.current = current
      writeLastActivity(session.startedAt, current)
      setLastActivity(current)
      setNow(current)
    },
    [session.startedAt]
  )

  // Any real interaction pushes the idle deadline forward. Visibility changes
  // check first, so returning after a long break still signs the user out.
  useEffect(() => {
    function handleActivity() {
      recordActivity()
    }

    function handleVisibility() {
      if (document.visibilityState !== "visible") return
      const current = Date.now()
      const idleLimit = session.idleTimeoutMinutes * 60_000
      if (
        current >= Date.parse(session.expiresAt) ||
        current - lastActivityRef.current >= idleLimit
      ) {
        expire()
        return
      }
      recordActivity(true)
    }

    const events = ["pointerdown", "keydown", "mousemove", "scroll", "touchstart"]
    events.forEach((event) =>
      window.addEventListener(event, handleActivity, { passive: true })
    )
    document.addEventListener("visibilitychange", handleVisibility)
    // A page restored from the back/forward cache doesn't reload, so check it
    // the same way as a returning tab.
    window.addEventListener("pageshow", handleVisibility)

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, handleActivity)
      )
      document.removeEventListener("visibilitychange", handleVisibility)
      window.removeEventListener("pageshow", handleVisibility)
    }
  }, [expire, recordActivity, session.expiresAt, session.idleTimeoutMinutes])

  // A one-second tick keeps the countdown honest and ends the session at the
  // earlier of the two deadlines.
  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      const idleLimit = session.idleTimeoutMinutes * 60_000
      if (
        current >= Date.parse(session.expiresAt) ||
        current - lastActivityRef.current >= idleLimit
      ) {
        expire()
      }
    }, 1000)

    return () => window.clearInterval(timer)
  }, [expire, session.expiresAt, session.idleTimeoutMinutes])

  const absoluteRemaining = Date.parse(session.expiresAt) - now
  const idleRemaining =
    lastActivity + session.idleTimeoutMinutes * 60_000 - now
  const absoluteWarning = absoluteRemaining <= ABSOLUTE_WARNING_MS
  const idleWarning = idleRemaining <= IDLE_WARNING_MS
  const mode =
    absoluteWarning && (!idleWarning || absoluteRemaining <= idleRemaining)
      ? "absolute"
      : idleWarning
        ? "idle"
        : null
  const remaining = mode === "absolute" ? absoluteRemaining : idleRemaining

  if (!mode || remaining <= 0) return null

  const label = formatRemaining(remaining)

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-md flex-col gap-3 rounded-2xl bg-card p-4 shadow-2xl ring-1 ring-foreground/10 sm:inset-x-auto sm:right-6 sm:mx-0"
    >
      <div>
        <p className="text-[0.6875rem] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          {mode === "idle" ? "Still there?" : "Session ending"}
        </p>
        <p className="mt-1 text-sm">
          {mode === "idle"
            ? `You've been idle. You'll be signed out in ${label}.`
            : `Your session ends in ${label}. Save any work now.`}
        </p>
      </div>
      <div className="flex justify-end">
        {mode === "idle" ? (
          <Button
            size="sm"
            className="h-9 rounded-full px-4"
            onClick={() => recordActivity(true)}
          >
            Stay signed in
          </Button>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="h-9 rounded-full px-4"
            onClick={expire}
          >
            Sign out now
          </Button>
        )}
      </div>
    </div>
  )
}
