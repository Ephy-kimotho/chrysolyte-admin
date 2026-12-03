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

export type NavItem = {
  title: string
  href: string
  permission?: string
}

export type NavGroup = {
  title: string
  items: readonly NavItem[]
}

/** The dashboard link sits above the grouped sections. */
export const dashboardNavItem: NavItem = {
  title: "Dashboard",
  href: "/dashboard",
  permission: "dashboard:ceo",
}

/** Staff sidebar links, grouped by the part of the business they serve. */
export const navGroups: readonly NavGroup[] = [
  {
    title: "Plan",
    items: [
      { title: "Clients", href: "/clients", permission: "clients:view" },
      { title: "Projects", href: "/projects", permission: "projects:view" },
      {
        title: "Project Consultants",
        href: "/project-consultants",
        permission: "instructions:view",
      },
      {
        title: "Procurement",
        href: "/procurement",
        permission: "procurement:view",
      },
    ],
  },
  {
    title: "Design",
    items: [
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
    ],
  },
  {
    title: "Build",
    items: [
      {
        title: "Construction",
        href: "/construction",
        permission: "projects:view",
      },
      {
        title: "Site Reports",
        href: "/site-reports",
        permission: "reports:view",
      },
      {
        title: "Safety & Quality",
        href: "/safety-quality",
        permission: "safety:view",
      },
      { title: "Stores", href: "/stores", permission: "stores:view" },
    ],
  },
  {
    title: "Control",
    items: [
      {
        title: "Financials",
        href: "/financials",
        permission: "finance:view",
      },
      {
        title: "Staff & KPI",
        href: "/staff-kpi",
        permission: "staff:view",
      },
      {
        title: "COO Operations",
        href: "/coo-operations",
        permission: "office:view",
      },
    ],
  },
  {
    title: "Review",
    items: [
      {
        title: "Board Analysis",
        href: "/board-analysis",
        permission: "dashboard:board",
      },
      { title: "Media", href: "/media", permission: "media:view" },
      {
        title: "Announcements",
        href: "/announcements",
        permission: "announcements:view",
      },
      {
        title: "Notifications",
        href: "/notifications",
        permission: "notifications:view",
      },
    ],
  },
  {
    title: "Admin",
    items: [
      { title: "Users", href: "/users", permission: "auth:users:view" },
      {
        title: "Roles & Permissions",
        href: "/roles",
        permission: "auth:roles:manage",
      },
      { title: "Audit Log", href: "/audit", permission: "auth:audit:view" },
      { title: "Settings", href: "/settings", permission: "settings:view" },
    ],
  },
]

/** Flat list, dashboard first, for route titles and page guards. */
export const navItems: readonly NavItem[] = [
  dashboardNavItem,
  ...navGroups.flatMap((group) => group.items),
]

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

/** Whether a user with these permissions may see a link. */
function isAllowed(item: NavItem, permissions: readonly string[]) {
  return !item.permission || permissions.includes("*") ||
    permissions.includes(item.permission)
}

/** Sidebar links the user is allowed to see, as one flat list. */
export function getNavItems(
  user: AuthUser | null,
  permissions: readonly string[] = []
): readonly NavItem[] {
  if (user && isClientUser(user)) return portalNavItems
  return navItems.filter((item) => isAllowed(item, permissions))
}

/**
 * Sidebar links grouped for display. Groups with no permitted links are
 * dropped, and client accounts get their portal section instead.
 */
export function getNavGroups(
  user: AuthUser | null,
  permissions: readonly string[] = []
): NavGroup[] {
  if (user && isClientUser(user)) {
    return [{ title: "Portal", items: portalNavItems }]
  }

  return navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => isAllowed(item, permissions)),
    }))
    .filter((group) => group.items.length > 0)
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
  return isAllowed(item, permissions)
}
