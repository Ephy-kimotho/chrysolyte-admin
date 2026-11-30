import type { Metadata } from "next"

import { ProcurementView } from "@/components/procurement/procurement-view"

export const metadata: Metadata = {
  title: "Procurement · Chrysolyte FirmControl",
}

export default function ProcurementPage() {
  return <ProcurementView />
}
