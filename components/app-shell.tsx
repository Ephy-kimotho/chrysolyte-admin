import { cookies } from "next/headers"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { SIDEBAR_STATE_COOKIE } from "@/lib/navigation"

/**
 * The signed-in shell shared by the staff and client layouts. The desktop
 * sidebar starts in whichever state the user left it, read on the server so a
 * collapsed sidebar doesn't flash open on load. Below `md` it's a drawer.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get(SIDEBAR_STATE_COOKIE)?.value !== "false"

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <SiteHeader />
        <div className="flex-1 px-4 pb-4 md:px-6 md:pb-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
