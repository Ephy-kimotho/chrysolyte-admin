"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, LogOut } from "lucide-react"
import { Collapsible } from "radix-ui"

import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useAnnouncements } from "@/hooks/use-announcements"
import { useLogout } from "@/hooks/use-logout"
import { pluralize } from "@/lib/format"
import {
  dashboardNavItem,
  getHomeRoute,
  getNavGroups,
  getNavItems,
  isNavItemActive,
  type NavItem,
} from "@/lib/navigation"
import { useAuth } from "@/providers/auth-provider"
import { cn } from "@/lib/utils"

const ANNOUNCEMENTS_HREF = "/announcements"

/**
 * A sidebar section whose links can be folded away by its heading. In the
 * collapsed icon rail the heading gives way to a divider and the links always
 * show, so no page is out of reach.
 */
function CollapsibleNavGroup({
  title,
  forceOpen,
  children,
}: {
  title: string
  forceOpen: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(true)

  return (
    <Collapsible.Root open={open || forceOpen} onOpenChange={setOpen}>
      <SidebarGroup className="px-4 py-0 group-data-[collapsible=icon]:px-0">
        <SidebarSeparator className="mx-auto my-1.5 hidden w-6 group-data-[collapsible=icon]:block" />
        <Collapsible.Trigger asChild>
          <SidebarGroupLabel
            asChild
            className="h-8 cursor-pointer px-3 text-[0.6875rem] font-bold tracking-[0.14em] text-sidebar-foreground/80 uppercase select-none group-data-[collapsible=icon]:hidden hover:text-sidebar-foreground"
          >
            <button type="button" className="w-full justify-between">
              {title}
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "transition-transform duration-200",
                  !open && "-rotate-90"
                )}
              />
            </button>
          </SidebarGroupLabel>
        </Collapsible.Trigger>
        <Collapsible.Content>
          <SidebarGroupContent>{children}</SidebarGroupContent>
        </Collapsible.Content>
      </SidebarGroup>
    </Collapsible.Root>
  )
}

/**
 * A count pill in the top-right corner of a sidebar link, shrunk onto the
 * icon's corner when the sidebar is collapsed.
 */
function NavBadge({ count }: { count: number }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1.5 right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-sidebar-primary px-1.5 text-[0.6875rem] leading-none font-semibold text-sidebar-primary-foreground tabular-nums group-data-[collapsible=icon]:top-0.5 group-data-[collapsible=icon]:right-0.5 group-data-[collapsible=icon]:h-4 group-data-[collapsible=icon]:min-w-4 group-data-[collapsible=icon]:px-1 group-data-[collapsible=icon]:text-[0.625rem]"
    >
      {count > 99 ? "99+" : count}
    </span>
  )
}

export function AppSidebar() {
  const pathname = usePathname()
  const { isMobile, setOpenMobile, state } = useSidebar()
  // The desktop icon rail. The mobile drawer always shows full titles.
  const isRail = state === "collapsed" && !isMobile
  const logoutMutation = useLogout()
  const { user, permissions } = useAuth()
  const items = getNavItems(user, permissions)
  const groups = getNavGroups(user, permissions)
  const showDashboard = items.some(
    (item) => item.href === dashboardNavItem.href
  )

  // Shares the announcements page's cache, so publishing or removing one
  // updates the count. Skipped for users without the Announcements link.
  const announcements = useAnnouncements({
    enabled: items.some((item) => item.href === ANNOUNCEMENTS_HREF),
  })
  const announcementCount = announcements.data?.length ?? 0

  function getBadgeCount(href: string) {
    return href === ANNOUNCEMENTS_HREF ? announcementCount : 0
  }

  const signOutLabel = logoutMutation.isPending ? "Signing out…" : "Sign out"

  // The mobile drawer stays open across client navigation unless closed here.
  const closeMobileSidebar = () => setOpenMobile(false)

  function renderNavItem(item: NavItem) {
    const badgeCount = getBadgeCount(item.href)
    const Icon = item.icon

    return (
      <SidebarMenuItem key={item.href}>
        <SidebarMenuButton
          asChild
          isActive={isNavItemActive(pathname, item.href)}
          tooltip={item.title}
          className={cn(
            "h-11 gap-3 rounded-lg px-3",
            // Room on the right so a badge doesn't cover the title.
            badgeCount > 0 && "pr-12",
            "group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
          )}
        >
          <Link href={item.href} onClick={closeMobileSidebar}>
            <Icon aria-hidden="true" />
            {/* Kept for screen readers when the rail hides the title. */}
            <span className="group-data-[collapsible=icon]:sr-only">
              {item.title}
              {badgeCount > 0 && (
                <span className="sr-only">
                  {" "}
                  ({badgeCount}{" "}
                  {pluralize(badgeCount, "announcement", "announcements")})
                </span>
              )}
            </span>
          </Link>
        </SidebarMenuButton>
        {badgeCount > 0 && <NavBadge count={badgeCount} />}
      </SidebarMenuItem>
    )
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-4 p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <Link
          href={user ? getHomeRoute(user, permissions) : "/dashboard"}
          onClick={closeMobileSidebar}
          aria-label="Chrysolyte"
          className="w-fit rounded-lg outline-hidden focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <Image
            src="/assets/images/logo.png"
            alt=""
            width={150}
            height={75}
            loading="eager"
            className="opacity-80 group-data-[collapsible=icon]:hidden"
          />
          <span
            aria-hidden="true"
            className="hidden size-11 items-center justify-center rounded-lg bg-sidebar-primary font-heading text-xl font-bold text-sidebar-primary-foreground group-data-[collapsible=icon]:flex"
          >
            C
          </span>
        </Link>
        <p className="text-xs tracking-[0.15em] uppercase group-data-[collapsible=icon]:hidden">
          Chrysolyte FirmControl
        </p>
      </SidebarHeader>

      <SidebarContent className="gap-1 pb-2 group-data-[collapsible=icon]:overflow-auto">
        {showDashboard && (
          <SidebarGroup className="px-4 py-0 group-data-[collapsible=icon]:px-0">
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5 group-data-[collapsible=icon]:items-center">
                {renderNavItem(dashboardNavItem)}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {groups.map((group) => (
          <CollapsibleNavGroup
            key={group.title}
            title={group.title}
            forceOpen={isRail}
          >
            <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
              {group.items.map(renderNavItem)}
            </SidebarMenu>
          </CollapsibleNavGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="lg"
              className="h-11 w-full font-bold group-data-[collapsible=icon]:size-11 group-data-[collapsible=icon]:p-0"
              disabled={logoutMutation.isPending}
              onClick={() => {
                closeMobileSidebar()
                logoutMutation.mutate()
              }}
            >
              <LogOut
                aria-hidden="true"
                className="hidden group-data-[collapsible=icon]:block"
              />
              <span className="group-data-[collapsible=icon]:sr-only">
                {signOutLabel}
              </span>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right" hidden={!isRail}>
            {signOutLabel}
          </TooltipContent>
        </Tooltip>
      </SidebarFooter>
    </Sidebar>
  )
}
