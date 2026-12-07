"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from "react"
import { usePathname, useRouter } from "next/navigation"
import { SessionTimeoutGuard } from "@/components/session-timeout"
import { WorkspaceLoader } from "@/components/workspace-loader"
import * as authApi from "@/lib/api/auth"
import {
  clearAccessToken,
  getAccessToken,
  subscribeAccessToken,
} from "@/lib/auth-token"
import { onUnauthorized, refreshAccessToken } from "@/lib/axios"
import {
  clearSession,
  getSession,
  isIdleExpired,
  isSessionExpired,
  subscribeSession,
  writeLastActivity,
} from "@/lib/session"
import {
  CHANGE_PASSWORD_ROUTE,
  PORTAL_ROUTE,
  canAccessPage,
  dashboardPages,
  getHomeRoute,
} from "@/lib/navigation"
import {
  isClientUser,
  type AuthUser,
  type LoginFormValues,
} from "@/lib/types/auth"

type AuthStatus = "loading" | "authenticated" | "unauthenticated"

interface AuthContextValue {
  user: AuthUser | null
  accessToken: string | null
  status: AuthStatus
  isLoggedIn: boolean
  /** Signed in as a client account, which only sees its projects. */
  isClient: boolean
  /** Effective backend permission slugs, e.g. `finance:invoices:manage`. */
  permissions: string[]
  /** True for `*` or a matching permission slug. */
  hasPermission: (permission: string) => boolean
  login: (values: LoginFormValues) => Promise<{
    user: AuthUser
    permissions: string[]
  }>
  /** Signs in with an emailed one-time code instead of a password. */
  loginWithOtp: (identifier: string, code: string) => Promise<{
    user: AuthUser
    permissions: string[]
  }>
  logout: () => Promise<void>
  /** Re-fetches `/auth/me` and updates `user` (e.g. after a password change). */
  refreshUser: () => Promise<AuthUser>
}

export const LOGIN_ROUTE = "/login"

/** Screens under `app/(auth)`, reachable without a session. */
const PUBLIC_ROUTES = [LOGIN_ROUTE, "/forgot-password", "/reset-password"]

function matchesRoute(pathname: string, routes: readonly string[]) {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  )
}

export function isPublicRoute(pathname: string) {
  return matchesRoute(pathname, PUBLIC_ROUTES)
}

/**
 * Screens that need a session: those under `app/(dashboard)`, which come from
 * `lib/navigation.ts` so a page added there is protected automatically, the
 * client portal under `app/(clients)`, and the change-password screen.
 */
const PROTECTED_ROUTES = [
  ...dashboardPages.map((item) => item.href),
  PORTAL_ROUTE,
  CHANGE_PASSWORD_ROUTE,
]

/**
 * Whether the path is a real route. Anything else is a 404, which renders its
 * own screen instead of bouncing a signed-out visitor to login.
 */
export function isAppRoute(pathname: string) {
  return (
    pathname === "/" ||
    isPublicRoute(pathname) ||
    matchesRoute(pathname, PROTECTED_ROUTES)
  )
}

/** Signed-out visitors are sent to login from real routes only, never from a 404. */
function shouldRedirectToLogin(pathname: string) {
  return isAppRoute(pathname) && !isPublicRoute(pathname)
}

export const AuthContext = createContext<AuthContextValue | null>(null)

const getServerToken = () => null
const getServerSession = () => null

export function AuthProvider({ children }: PropsWithChildren) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [permissions, setPermissions] = useState<string[]>([])
  const [status, setStatus] = useState<AuthStatus>("loading")
  const bootstrapped = useRef(false)

  // Mirrors the module-level token, so consumers re-render when the axios
  // interceptor refreshes it behind the scenes.
  const accessToken = useSyncExternalStore(
    subscribeAccessToken,
    getAccessToken,
    getServerToken
  )
  const session = useSyncExternalStore(
    subscribeSession,
    getSession,
    getServerSession
  )

  const endSession = useCallback(() => {
    clearAccessToken()
    clearSession()
    setUser(null)
    setPermissions([])
    setStatus("unauthenticated")
  }, [])

  // On load: trade the refresh cookie for an access token, load the profile,
  // then send the visitor to the right place.
  useEffect(() => {
    if (bootstrapped.current) return
    bootstrapped.current = true

    const startPath = window.location.pathname

    async function bootstrap() {
      try {
        await refreshAccessToken()
        const activeSession = getSession()
        // A reload must not restart the idle clock. The server already
        // rejected an expired absolute session during the refresh.
        if (
          activeSession &&
          (isSessionExpired(activeSession) || isIdleExpired(activeSession))
        ) {
          try {
            await authApi.logout()
          } catch {
            // Clearing the local session below is enough.
          }
          throw new Error("Session expired")
        }

        const [profile, access] = await Promise.all([
          authApi.fetchMe(),
          authApi.fetchMyPermissions(),
        ])
        if (activeSession) writeLastActivity(activeSession.startedAt)
        setUser(profile)
        setPermissions(access.permissions)
        setStatus("authenticated")
        if (startPath === "/" || isPublicRoute(startPath)) {
          router.replace(getHomeRoute(profile, access.permissions))
        }
      } catch {
        endSession()
        if (shouldRedirectToLogin(startPath)) router.replace(LOGIN_ROUTE)
      }
    }

    void bootstrap()
  }, [router, endSession])

  // A refresh that fails mid-session (cookie expired or revoked) ends it.
  useEffect(() => {
    return onUnauthorized(() => {
      endSession()
      if (shouldRedirectToLogin(window.location.pathname)) {
        router.replace(LOGIN_ROUTE)
      }
    })
  }, [router, endSession])

  // Both sign-in methods store the token first, then load the profile.
  const startSession = useCallback(async () => {
    const activeSession = getSession()
    if (activeSession) writeLastActivity(activeSession.startedAt)
    const [profile, access] = await Promise.all([
      authApi.fetchMe(),
      authApi.fetchMyPermissions(),
    ])
    setUser(profile)
    setPermissions(access.permissions)
    setStatus("authenticated")
    return { user: profile, permissions: access.permissions }
  }, [])

  const login = useCallback(
    async (values: LoginFormValues) => {
      await authApi.login(values)
      return startSession()
    },
    [startSession]
  )

  const loginWithOtp = useCallback(
    async (identifier: string, code: string) => {
      await authApi.verifyLoginOtp(identifier, code)
      return startSession()
    },
    [startSession]
  )

  const refreshUser = useCallback(async () => {
    const [profile, access] = await Promise.all([
      authApi.fetchMe(),
      authApi.fetchMyPermissions(),
    ])
    setUser(profile)
    setPermissions(access.permissions)
    return profile
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      endSession()
    }
  }, [endSession])

  // The idle or absolute deadline was reached: clear the server cookie too,
  // then leave the user on the login screen.
  const expireSession = useCallback(() => {
    endSession()
    if (shouldRedirectToLogin(window.location.pathname)) {
      router.replace(LOGIN_ROUTE)
    }
    // Clear the server cookie in the background; the local session is
    // already gone even if this request fails.
    void authApi.logout().catch(() => {})
  }, [endSession, router])

  // A signed-in user on a page their account can't open, e.g. a client on
  // /dashboard. They're sent home, and the page never renders meanwhile.
  const isOffLimits =
    user !== null &&
    isAppRoute(pathname) &&
    !isPublicRoute(pathname) &&
    !canAccessPage(user, pathname, permissions)

  useEffect(() => {
    if (isOffLimits && user) {
      router.replace(getHomeRoute(user, permissions))
    }
  }, [isOffLimits, user, permissions, router])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      status,
      isLoggedIn: status === "authenticated" && user !== null,
      isClient: user !== null && isClientUser(user),
      permissions,
      hasPermission: (permission: string) =>
        permissions.includes("*") || permissions.includes(permission),
      login,
      loginWithOtp,
      logout,
      refreshUser,
    }),
    [user, accessToken, status, permissions, login, loginWithOtp, logout, refreshUser]
  )

  return (
    <AuthContext.Provider value={value}>
      {status === "loading" || isOffLimits ? <WorkspaceLoader /> : children}
      {status === "authenticated" && session && (
        <SessionTimeoutGuard
          key={session.startedAt}
          session={session}
          onExpire={expireSession}
        />
      )}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }

  return context
}
