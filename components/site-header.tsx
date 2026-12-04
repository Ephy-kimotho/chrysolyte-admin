"use client"

import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"

import { UserMenu } from "@/components/user-menu"
import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useCurrentMinute } from "@/hooks/use-current-minute"
import { formatDateTime } from "@/lib/format"
import { allPages, detailPageTitles, isNavItemActive } from "@/lib/navigation"

/**
 * The keyboard shortcut for the sidebar toggle. It only renders inside an open
 * tooltip, so reading the platform here never runs on the server.
 */
function SidebarShortcut() {
  const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent)
  return (
    <kbd className="ml-2 font-sans opacity-70">{isMac ? "⌘B" : "Ctrl+B"}</kbd>
  )
}

/**
 * Collapses the desktop sidebar to its icon rail and back, or opens the
 * drawer below `md`.
 */
function SidebarToggle() {
  const { isMobile, open, toggleSidebar } = useSidebar()

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="-ml-1 print:hidden"
          aria-label={
            isMobile
              ? "Open menu"
              : open
                ? "Collapse sidebar"
                : "Expand sidebar"
          }
          onClick={toggleSidebar}
        >
          <Menu aria-hidden="true" className="size-5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" hidden={isMobile}>
        {open ? "Collapse sidebar" : "Expand sidebar"}
        <SidebarShortcut />
      </TooltipContent>
    </Tooltip>
  )
}

export function SiteHeader() {
  const pathname = usePathname()
  const now = useCurrentMinute()
  const title =
    detailPageTitles.find((item) => pathname.startsWith(`${item.parentHref}/`))
      ?.title ??
    allPages.find((item) => isNavItemActive(pathname, item.href))?.title

  return (
    <header className="flex items-center gap-3 p-4 md:gap-4 md:px-6 md:pt-6 md:pb-4">
      <SidebarToggle />
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="truncate font-heading text-2xl font-bold text-heading md:text-3xl">
          {title}
        </h1>
        {/* Fixed height keeps the title from shifting when the time appears. */}
        <p className="h-5 truncate text-sm text-muted-foreground">
          {now !== null && (
            <time dateTime={new Date(now).toISOString()}>
              {formatDateTime(now)}
            </time>
          )}
        </p>
      </div>
      <UserMenu className="ml-auto print:hidden" />
    </header>
  )
}
