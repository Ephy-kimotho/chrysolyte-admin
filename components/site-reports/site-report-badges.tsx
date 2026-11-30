import { Badge } from "@/components/ui/badge"
import {
  siteReportStatusLabels,
  siteReportVisibilityLabels,
  type SiteReportStatus,
  type SiteReportVisibility,
} from "@/lib/types/site-reports"

function statusVariant(status: string) {
  switch (status) {
    case "Submitted":
      return "warning" as const
    case "Reviewed":
      return "default" as const
    case "ApprovedForClient":
      return "success" as const
    default:
      return "secondary" as const
  }
}

/** The report's place in the Draft → Submitted → Approved workflow. */
export function SiteReportStatusBadge({ status }: { status: string }) {
  const label = siteReportStatusLabels[status as SiteReportStatus] ?? status

  return (
    <Badge variant={statusVariant(status)} className="h-6 font-semibold">
      {label}
    </Badge>
  )
}

/** The audience the report was filed for. */
export function SiteReportVisibilityBadge({
  visibility,
}: {
  visibility: string
}) {
  const label =
    siteReportVisibilityLabels[visibility as SiteReportVisibility] ?? visibility

  return (
    <Badge variant="outline" className="h-6 font-medium">
      {label}
    </Badge>
  )
}
