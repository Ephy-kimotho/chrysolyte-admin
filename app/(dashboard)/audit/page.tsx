import type { Metadata } from "next"

import { AuditView } from "@/components/audit/audit-view"

export const metadata: Metadata = {
  title: "Audit Log · Chrysolyte FirmControl",
}

export default function AuditPage() {
  return <AuditView />
}
