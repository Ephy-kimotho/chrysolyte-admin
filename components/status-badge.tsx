import { Badge } from "@/components/ui/badge"

/** Readable labels for the API's run-together status values. */
const statusLabels: Record<string, string> = {
  InProgress: "In progress",
  IssuedForConstruction: "Issued for construction",
  AsBuilt: "As built",
  ForApproval: "For approval",
  ForConstruction: "For construction",
  UnderReview: "Under review",
  NearMiss: "Near miss",
  PropertyDamage: "Property damage",
  ConditionalPass: "Conditional pass",
}

const successStatuses = new Set([
  "Approved",
  "Pass",
  "AsBuilt",
  "Closed",
  "Completed",
  "Returned",
])

const warningStatuses = new Set([
  "Pending",
  "UnderReview",
  "InProgress",
  "Open",
  "Responded",
  "ConditionalPass",
  "IssuedForConstruction",
  "ForApproval",
  "ForConstruction",
  "Outstanding",
  "Minor",
  "Moderate",
])

const destructiveStatuses = new Set([
  "Rejected",
  "Fail",
  "Withdrawn",
  "Superseded",
  "Serious",
  "Fatal",
])

function badgeVariant(status: string) {
  if (successStatuses.has(status)) return "success" as const
  if (destructiveStatuses.has(status)) return "destructive" as const
  if (warningStatuses.has(status)) return "warning" as const
  return "secondary" as const
}

/** A coloured label for a record's status or result. */
export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={badgeVariant(status)} className="h-6 font-semibold">
      {statusLabels[status] ?? status}
    </Badge>
  )
}
