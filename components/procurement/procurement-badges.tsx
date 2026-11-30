import type { ComponentProps } from "react"

import { Badge } from "@/components/ui/badge"
import {
  formatProcurementRequestStatus,
  formatProcurementUrgency,
  formatPurchaseOrderStatus,
} from "@/lib/types/procurement"

type BadgeVariant = ComponentProps<typeof Badge>["variant"]

const requestStatusVariants: Record<string, BadgeVariant> = {
  Draft: "secondary",
  PendingApproval: "warning",
  Approved: "success",
  Rejected: "destructive",
  OnOrder: "default",
  Delivered: "success",
  Closed: "outline",
}

const urgencyVariants: Record<string, BadgeVariant> = {
  Normal: "outline",
  Urgent: "warning",
  Critical: "destructive",
}

const purchaseOrderStatusVariants: Record<string, BadgeVariant> = {
  Issued: "default",
  PartialDelivery: "warning",
  FullyDelivered: "success",
  Cancelled: "outline",
}

export function ProcurementRequestStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={requestStatusVariants[status] ?? "outline"}>
      {formatProcurementRequestStatus(status)}
    </Badge>
  )
}

export function ProcurementUrgencyBadge({ urgency }: { urgency: string }) {
  return (
    <Badge variant={urgencyVariants[urgency] ?? "outline"}>
      {formatProcurementUrgency(urgency)}
    </Badge>
  )
}

export function PurchaseOrderStatusBadge({ status }: { status: string }) {
  return (
    <Badge variant={purchaseOrderStatusVariants[status] ?? "outline"}>
      {formatPurchaseOrderStatus(status)}
    </Badge>
  )
}

export function StoreUpdatedBadge({ updated }: { updated: boolean }) {
  return (
    <Badge variant={updated ? "success" : "outline"}>
      {updated ? "Store updated" : "Store not updated"}
    </Badge>
  )
}
