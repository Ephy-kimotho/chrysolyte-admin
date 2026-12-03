import type { z } from "zod"

import type {
  grnSchema,
  itemLineSchema,
  procurementRequestSchema,
  purchaseOrderSchema,
  quotationSchema,
  supplierSchema,
} from "@/lib/schemas/procurement"

/** The statuses a procurement request moves through. */
export const procurementRequestStatuses = [
  "Draft",
  "PendingApproval",
  "Approved",
  "Rejected",
  "OnOrder",
  "Delivered",
  "Closed",
] as const

export type ProcurementRequestStatus =
  (typeof procurementRequestStatuses)[number]

export const procurementUrgencies = ["Normal", "Urgent", "Critical"] as const

export type ProcurementUrgency = (typeof procurementUrgencies)[number]

export function isProcurementUrgency(
  value: string
): value is ProcurementUrgency {
  return (procurementUrgencies as readonly string[]).includes(value)
}

/** The statuses a purchase order moves through. */
export const purchaseOrderStatuses = [
  "Issued",
  "PartialDelivery",
  "FullyDelivered",
  "Cancelled",
] as const

export type PurchaseOrderStatus = (typeof purchaseOrderStatuses)[number]

export function isPurchaseOrderStatus(
  value: string
): value is PurchaseOrderStatus {
  return (purchaseOrderStatuses as readonly string[]).includes(value)
}

/** A supplier as `GET /projects/suppliers` returns it. */
export type SupplierResponse = {
  supplier_id: string
  name: string
  contact: string | null
  phone: string | null
  email: string | null
  address: string | null
  categories: string[] | null
  /** Timestamp with offset, e.g. `2026-11-30T09:15:00+03:00`. */
  created_at: string
}

export type Supplier = {
  id: string
  name: string
  contact: string | null
  phone: string | null
  email: string | null
  address: string | null
  categories: string[]
  /** ISO date and time. */
  createdAt: string
}

export type SupplierFilters = {
  /** Matches name, contact or email. */
  search?: string
}

export type SupplierFormValues = z.infer<typeof supplierSchema>

/** Body of `POST /projects/suppliers` and `PATCH /projects/suppliers/{id}`. */
export type SupplierPayload = {
  name: string
  contact?: string
  phone?: string
  email?: string
  address?: string
  categories?: string[]
}

/** A request as `GET /projects/procurement` returns it. */
export type ProcurementRequestResponse = {
  request_id: string
  project_id: string
  requested_by: string
  item: string
  qty: number
  unit: string | null
  purpose: string | null
  urgency: string
  status: string
  approved_by: string | null
  approved_at: string | null
  decision_reason: string | null
  created_at: string
  updated_at: string
}

export type ProcurementRequest = {
  id: string
  projectId: string
  requestedBy: string
  item: string
  qty: number
  unit: string | null
  purpose: string | null
  urgency: string
  status: string
  approvedBy: string | null
  /** ISO date and time, or null before a decision. */
  approvedAt: string | null
  decisionReason: string | null
  createdAt: string
  updatedAt: string
}

export type ProcurementRequestFilters = {
  projectId?: string
  status?: ProcurementRequestStatus
  urgency?: ProcurementUrgency
}

export type ProcurementRequestFormValues = z.infer<
  typeof procurementRequestSchema
>

/** Body of `POST /projects/procurement`. */
export type ProcurementRequestCreatePayload = {
  project_id: string
  item: string
  qty: number
  unit?: string
  purpose?: string
  urgency: ProcurementUrgency
}

/** Body of `PATCH /projects/procurement/{request_id}`. */
export type ProcurementRequestUpdatePayload = {
  item: string
  qty: number
  unit: string
  purpose: string
  urgency: ProcurementUrgency
}

/** A quotation as `GET /projects/procurement/{request_id}/quotations` returns it. */
export type QuotationResponse = {
  quotation_id: string
  request_id: string
  supplier_id: string | null
  /** Set when the supplier wasn't in the directory. */
  supplier_name: string | null
  amount: number
  lead_time_days: number | null
  valid_until: string | null
  notes: string | null
  document_url: string | null
  selected: boolean
  created_at: string
}

export type Quotation = {
  id: string
  requestId: string
  supplierId: string | null
  /** Set when the supplier wasn't in the directory. */
  supplierName: string | null
  amount: number
  leadTimeDays: number | null
  /** ISO date (yyyy-MM-dd). */
  validUntil: string | null
  notes: string | null
  documentUrl: string | null
  selected: boolean
  createdAt: string
}

export type QuotationFormValues = z.infer<typeof quotationSchema>

/** Body of `POST /projects/procurement/{request_id}/quotations`. */
export type QuotationPayload = {
  supplier_id?: string | null
  supplier_name?: string | null
  amount: number
  lead_time_days?: number | null
  valid_until?: string | null
  notes?: string | null
  document_url?: string | null
}

/**
 * Items on purchase orders and goods received notes are free-form JSON in the
 * API. This app writes `{ item, qty, unit }`; reads tolerate other keys so
 * records created elsewhere still display.
 */
export type ProcurementItem = {
  [key: string]: unknown
  item?: string
  name?: string
  description?: string
  qty?: number
  quantity?: number
  unit?: string
  unit_price?: number
  price?: number
  amount?: number
}

export type ProcurementItemLine = z.infer<typeof itemLineSchema>

/** A purchase order as `GET /projects/purchase-orders` returns it. */
export type PurchaseOrderResponse = {
  po_id: string
  po_number: string
  project_id: string
  supplier_id: string | null
  quotation_id: string | null
  items: ProcurementItem[]
  total_amount: number
  status: string
  issued_by: string
  issued_at: string
  expected_delivery: string | null
  created_at: string
}

export type PurchaseOrder = {
  id: string
  number: string
  projectId: string
  supplierId: string | null
  quotationId: string | null
  items: ProcurementItem[]
  totalAmount: number
  status: string
  issuedBy: string
  issuedAt: string
  /** ISO date (yyyy-MM-dd). */
  expectedDelivery: string | null
  createdAt: string
}

export type PurchaseOrderFilters = {
  projectId?: string
  status?: PurchaseOrderStatus
}

export type PurchaseOrderFormValues = z.infer<typeof purchaseOrderSchema>

/** Body of `POST /projects/purchase-orders`. */
export type PurchaseOrderCreatePayload = {
  po_number?: string
  project_id: string
  supplier_id?: string
  quotation_id?: string
  items: ProcurementItemLine[]
  total_amount: number
  expected_delivery?: string
}

/** Body of `PATCH /projects/purchase-orders/{po_id}`. */
export type PurchaseOrderUpdatePayload = {
  supplier_id?: string | null
  items: ProcurementItemLine[]
  total_amount: number
  status?: PurchaseOrderStatus
  expected_delivery?: string | null
}

/** A goods received note as `GET /projects/grns` returns it. */
export type GrnResponse = {
  grn_id: string
  grn_number: string
  purchase_order_id: string | null
  project_id: string
  received_by: string
  received_at: string
  items: ProcurementItem[]
  photo_urls: string[] | null
  store_updated: boolean
  created_at: string
}

export type Grn = {
  id: string
  number: string
  purchaseOrderId: string | null
  projectId: string
  receivedBy: string
  receivedAt: string
  items: ProcurementItem[]
  photoUrls: string[]
  storeUpdated: boolean
  createdAt: string
}

export type GrnFilters = {
  projectId?: string
  purchaseOrderId?: string
}

export type GrnFormValues = z.infer<typeof grnSchema>

/** Body of `POST /projects/grns`. */
export type GrnCreatePayload = {
  grn_number?: string
  purchase_order_id?: string
  project_id: string
  items: ProcurementItemLine[]
  photo_urls?: string[]
  update_store: boolean
}

const requestStatusLabels: Record<string, string> = {
  Draft: "Draft",
  PendingApproval: "Pending approval",
  Approved: "Approved",
  Rejected: "Rejected",
  OnOrder: "On order",
  Delivered: "Delivered",
  Closed: "Closed",
}

const poStatusLabels: Record<string, string> = {
  Issued: "Issued",
  PartialDelivery: "Partial delivery",
  FullyDelivered: "Fully delivered",
  Cancelled: "Cancelled",
}

const urgencyLabels: Record<string, string> = {
  Normal: "Normal",
  Urgent: "Urgent",
  Critical: "Critical",
}

export function formatProcurementRequestStatus(status: string) {
  return requestStatusLabels[status] ?? status
}

export function formatPurchaseOrderStatus(status: string) {
  return poStatusLabels[status] ?? status
}

export function formatProcurementUrgency(urgency: string) {
  return urgencyLabels[urgency] ?? urgency
}

/** A readable short reference for a UUID, e.g. `1a2b3c4d`. */
export function shortReference(id: string) {
  return id.length > 12 ? id.slice(0, 8) : id
}

/** The item's name however the API record spells it. */
function itemName(item: ProcurementItem) {
  if (typeof item.item === "string" && item.item.trim()) return item.item
  if (typeof item.name === "string" && item.name.trim()) return item.name
  if (typeof item.description === "string" && item.description.trim()) {
    return item.description
  }
  return "Unnamed item"
}

function itemQuantity(item: ProcurementItem) {
  if (typeof item.qty === "number") return item.qty
  if (typeof item.quantity === "number") return item.quantity
  return null
}

/** A short, comma-separated description of a PO or GRN's items. */
export function summarizeItems(items: ProcurementItem[], limit = 2) {
  if (items.length === 0) return "No items"

  const labels = items.map((item) => {
    const quantity = itemQuantity(item)
    const unit =
      typeof item.unit === "string" && item.unit ? ` ${item.unit}` : ""
    return quantity === null
      ? itemName(item)
      : `${itemName(item)} × ${quantity}${unit}`
  })

  if (labels.length <= limit) return labels.join(", ")
  return `${labels.slice(0, limit).join(", ")} +${labels.length - limit} more`
}
