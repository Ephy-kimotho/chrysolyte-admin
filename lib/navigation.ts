import {
  Bell,
  BriefcaseBusiness,
  Building2,
  ChartLine,
  ClipboardList,
  DraftingCompass,
  FolderKanban,
  Handshake,
  HardHat,
  Images,
  KeyRound,
  LayoutDashboard,
  Megaphone,
  PenTool,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingCart,
  UserCog,
  UsersRound,
  Wallet,
  Warehouse,
  type LucideIcon,
} from "lucide-react"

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

/**
 * The cookie that remembers whether the desktop sidebar is expanded. The
 * sidebar writes it on toggle and the shell layouts read it on the server.
 */
export const SIDEBAR_STATE_COOKIE = "sidebar_state"

export type NavItem = {
  title: string
  /** Shown beside the title, and alone when the sidebar is collapsed. */
  icon: LucideIcon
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
  icon: LayoutDashboard,
  href: "/dashboard",
  permission: "dashboard:ceo",
}

/** Staff sidebar links, grouped by the part of the business they serve. */
export const navGroups: readonly NavGroup[] = [
  {
    title: "Plan",
    items: [
      {
        title: "Clients",
        icon: Handshake,
        href: "/clients",
        permission: "clients:view",
      },
      {
        title: "Projects",
        icon: FolderKanban,
        href: "/projects",
        permission: "projects:view",
      },
      {
        title: "Project Consultants",
        icon: BriefcaseBusiness,
        href: "/project-consultants",
        permission: "instructions:view",
      },
      {
        title: "Procurement",
        icon: ShoppingCart,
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
        icon: PenTool,
        href: "/design-portal",
        permission: "design:view",
      },
      {
        title: "Technical",
        icon: DraftingCompass,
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
        icon: HardHat,
        href: "/construction",
        permission: "projects:view",
      },
      {
        title: "Site Reports",
        icon: ClipboardList,
        href: "/site-reports",
        permission: "reports:view",
      },
      {
        title: "Safety & Quality",
        icon: ShieldCheck,
        href: "/safety-quality",
        permission: "safety:view",
      },
      {
        title: "Stores",
        icon: Warehouse,
        href: "/stores",
        permission: "stores:view",
      },
    ],
  },
  {
    title: "Control",
    items: [
      {
        title: "Financials",
        icon: Wallet,
        href: "/financials",
        permission: "finance:view",
      },
      {
        title: "Staff & KPI",
        icon: UsersRound,
        href: "/staff-kpi",
        permission: "staff:view",
      },
      {
        title: "COO Operations",
        icon: Building2,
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
        icon: ChartLine,
        href: "/board-analysis",
        permission: "dashboard:board",
      },
      {
        title: "Media",
        icon: Images,
        href: "/media",
        permission: "media:view",
      },
      {
        title: "Announcements",
        icon: Megaphone,
        href: "/announcements",
        permission: "announcements:view",
      },
      {
        title: "Notifications",
        icon: Bell,
        href: "/notifications",
        permission: "notifications:view",
      },
    ],
  },
  {
    title: "Admin",
    items: [
      {
        title: "Users",
        icon: UserCog,
        href: "/users",
        permission: "auth:users:view",
      },
      {
        title: "Roles & Permissions",
        icon: KeyRound,
        href: "/roles",
        permission: "auth:roles:manage",
      },
      {
        title: "Audit Log",
        icon: ScrollText,
        href: "/audit",
        permission: "auth:audit:view",
      },
      {
        title: "Settings",
        icon: Settings,
        href: "/settings",
        permission: "settings:view",
      },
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
export const portalNavItems: readonly NavItem[] = [
  { title: "Projects", icon: FolderKanban, href: `${PORTAL_ROUTE}/projects` },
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
  return (
    !item.permission ||
    permissions.includes("*") ||
    permissions.includes(item.permission)
  )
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
  const item = navItems.find((entry) => isNavItemActive(pathname, entry.href))
  if (!item) return true
  return isAllowed(item, permissions)
}
