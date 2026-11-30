import {
  isClientUser,
  mustChangePassword,
  type AuthUser,
} from "@/lib/types/auth"

/**
 * Where a staff account on a temporary password sets its own. It sits in the
 * auth layout but needs a session, so it's neither public nor in the sidebar.
 */
export const CHANGE_PASSWORD_ROUTE = "/change-password"

export const navItems = [
  { title: "Dashboard", href: "/dashboard", permission: "dashboard:ceo" },
  { title: "Projects", href: "/projects", permission: "projects:view" },
  { title: "Clients", href: "/clients", permission: "clients:view" },
  {
    title: "Site Reports",
    href: "/site-reports",
    permission: "reports:view",
  },
  {
    title: "Construction",
    href: "/construction",
    permission: "projects:view",
  },
  {
    title: "Project Consultants",
    href: "/project-consultants",
    permission: "instructions:view",
  },
  {
    title: "Design Portal",
    href: "/design-portal",
    permission: "design:view",
  },
  {
    title: "Technical",
    href: "/technical",
    permission: "drawings:view",
  },
  {
    title: "Procurement",
    href: "/procurement",
    permission: "procurement:view",
  },
  {
    title: "Safety & Quality",
    href: "/safety-quality",
    permission: "safety:view",
  },
  {
    title: "COO Operations",
    href: "/coo-operations",
    permission: "office:view",
  },
  { title: "Stores", href: "/stores", permission: "stores:view" },
  { title: "Financials", href: "/financials", permission: "finance:view" },
  {
    title: "Staff & KPI",
    href: "/staff-kpi",
    permission: "staff:view",
  },
  {
    title: "Board Analysis",
    href: "/board-analysis",
    permission: "dashboard:board",
  },
  {
    title: "Announcements",
    href: "/announcements",
    permission: "announcements:view",
  },
  { title: "Media", href: "/media", permission: "media:view" },
  {
    title: "Notifications",
    href: "/notifications",
    permission: "notifications:view",
  },
  { title: "Users", href: "/users", permission: "auth:users:view" },
  {
    title: "Roles & Permissions",
    href: "/roles",
    permission: "auth:roles:manage",
  },
  { title: "Settings", href: "/settings", permission: "settings:view" },
  { title: "Audit Log", href: "/audit", permission: "auth:audit:view" },
] as const

/** Where client accounts work. Everything under it is client-only. */
export const PORTAL_ROUTE = "/portal"

/** Sidebar links for client accounts, under `app/(clients)`. */
export const portalNavItems = [
  { title: "Projects", href: `${PORTAL_ROUTE}/projects` },
]

/** Account pages inside the dashboard shell that aren't sidebar links. */
export const accountItems = [{ title: "Profile", href: "/profile" }]

/**
 * Detail pages whose header title differs from their section's, e.g.
 * `/projects/[projectId]` shows "Project" rather than "Projects".
 */
export const detailPageTitles = [
  { parentHref: "/projects", title: "Project" },
  { parentHref: `${PORTAL_ROUTE}/projects`, title: "Project" },
]

/** Every page in the dashboard shell, used for header titles and route guards. */
export const dashboardPages = [...navItems, ...accountItems]

/** Every signed-in page, staff and client, used for header titles. */
export const allPages = [...dashboardPages, ...portalNavItems]

export function isNavItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** Where a signed-in user lands after login or when a page is off limits. */
export function getHomeRoute(
  user: AuthUser,
  permissions: readonly string[] = []
) {
  if (mustChangePassword(user)) return CHANGE_PASSWORD_ROUTE
  if (isClientUser(user)) return `${PORTAL_ROUTE}/projects`
  const firstAllowed = getNavItems(user, permissions)[0]
  return firstAllowed?.href ?? "/profile"
}

/** Sidebar links the user is allowed to see. */
export function getNavItems(
  user: AuthUser | null,
  permissions: readonly string[] = []
) {
  if (user && isClientUser(user)) return portalNavItems
  return navItems.filter(
    (item) => !item.permission || permissions.includes("*") ||
      permissions.includes(item.permission)
  )
}

/**
 * Whether the user may open a signed-in page. Client accounts are kept to the
 * portal and staff to everything else. A temporary password locks the
 * account to the change-password screen, which is closed to everyone else,
 * so changing it sends the user on to their home page.
 */
export function canAccessPage(
  user: AuthUser,
  pathname: string,
  permissions: readonly string[] = []
) {
  if (mustChangePassword(user)) return pathname === CHANGE_PASSWORD_ROUTE
  if (pathname === CHANGE_PASSWORD_ROUTE) return false
  if (isClientUser(user)) return isNavItemActive(pathname, PORTAL_ROUTE)
  if (pathname === "/profile") return true
  const item = navItems.find((entry) =>
    isNavItemActive(pathname, entry.href)
  )
  if (!item) return true
  return !item.permission || permissions.includes("*") ||
    permissions.includes(item.permission)
}
