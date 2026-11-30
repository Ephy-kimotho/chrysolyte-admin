import type { Metadata } from "next"

import { MediaView } from "@/components/media/media-view"

export const metadata: Metadata = {
  title: "Media · Chrysolyte FirmControl",
}

export default function MediaPage() {
  return <MediaView />
}
