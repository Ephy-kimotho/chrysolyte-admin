import { AppShell } from "@/components/app-shell"

/**
 * The client portal shell. It shares the staff shell's look, but the sidebar
 * only lists the portal's pages for a client account.
 */
export default function ClientsLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <AppShell>{children}</AppShell>
}
