import type { Metadata } from "next"

import { SafetyQualityView } from "@/components/safety-quality/safety-quality-view"

export const metadata: Metadata = {
  title: "Safety & Quality · Chrysolyte FirmControl",
}

export default function SafetyQualityPage() {
  return <SafetyQualityView />
}
