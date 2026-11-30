import type { Metadata } from "next"

import { TechnicalView } from "@/components/technical/technical-view"

export const metadata: Metadata = {
  title: "Technical · Chrysolyte FirmControl",
}

export default function TechnicalPage() {
  return <TechnicalView />
}
