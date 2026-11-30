import type { Metadata } from "next"

import { SiteReportsView } from "@/components/site-reports/site-reports-view"

export const metadata: Metadata = {
  title: "Site Reports · Chrysolyte FirmControl",
}

export default function SiteReportsPage() {
  return <SiteReportsView />
}
