import { isValid, parseISO } from "date-fns"

import { axiosInstance } from "@/lib/axios"
import type {
  Grn,
  GrnCreatePayload,
  GrnFilters,
  GrnFormValues,
  GrnResponse,
  ProcurementItem,
  ProcurementItemLine,
  ProcurementRequest,
  ProcurementRequestCreatePayload,
  ProcurementRequestFilters,
  ProcurementRequestFormValues,
  ProcurementRequestResponse,
  ProcurementRequestUpdatePayload,
  PurchaseOrder,
  PurchaseOrderCreatePayload,
  PurchaseOrderFilters,
  PurchaseOrderFormValues,
  PurchaseOrderResponse,
  PurchaseOrderStatus,
  PurchaseOrderUpdatePayload,
  Quotation,
  QuotationFormValues,
  QuotationPayload,
  QuotationResponse,
  Supplier,
  SupplierFilters,
  SupplierFormValues,
  SupplierPayload,
  SupplierResponse,
} from "@/lib/types/procurement"

/** `2026-11-23T18:27:32.313567+03:00` → `2026-11-23T15:27:32.313Z`. */
function toIsoDateTime(timestamp: string) {
  const date = parseISO(timestamp)
  return isValid(date) ? date.toISOString() : timestamp
}

function toNumber(value: unknown) {
  if (typeof value === "number") return value
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function toNullableNumber(value: unknown) {
  if (value === null || value === undefined || value === "") return null
  const parsed = typeof value === "number" ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function toItems(value: unknown): ProcurementItem[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (item): item is ProcurementItem => typeof item === "object" && item !== null
  )
}

// ── Suppliers ─────────────────────────────────────────────────────

function toSupplier(row: SupplierResponse): Supplier {
  return {
    id: row.supplier_id,
    name: row.name,
    contact: row.contact || null,
    phone: row.phone || null,
    email: row.email || null,
    address: row.address || null,
    categories: Array.isArray(row.categories)
      ? row.categories.filter(
          (category): category is string => typeof category === "string"
        )
      : [],
    createdAt: toIsoDateTime(row.created_at),
  }
}

/** Splits the form's comma-separated categories into a clean list. */
function splitCategories(value: string) {
  return value
    .split(",")
    .map((category) => category.trim())
    .filter(Boolean)
}

function toSupplierPayload(values: SupplierFormValues): SupplierPayload {
  return {
    name: values.name,
    contact: values.contact,
    phone: values.phone,
    email: values.email,
    address: values.address,
    categories: splitCategories(values.categories),
  }
}

/** Suppliers, optionally narrowed by a name, contact or email search. */
export async function listSuppliers(filters: SupplierFilters = {}) {
  const response = await axiosInstance.get<SupplierResponse[]>(
    "/projects/suppliers",
    { params: { search: filters.search || undefined } }
  )
  return response.data.map(toSupplier)
}

/** Adds a supplier to the directory. */
export async function createSupplier(values: SupplierFormValues) {
  const response = await axiosInstance.post<SupplierResponse>(
    "/projects/suppliers",
    toSupplierPayload(values)
  )
  return toSupplier(response.data)
}

/** Saves changes to a supplier. Blank fields clear their values. */
export async function updateSupplier(
  supplierId: string,
  values: SupplierFormValues
) {
  const response = await axiosInstance.patch<SupplierResponse>(
    `/projects/suppliers/${encodeURIComponent(supplierId)}`,
    toSupplierPayload(values)
  )
  return toSupplier(response.data)
}

/** Removes a supplier from the directory. */
export async function deleteSupplier(supplierId: string) {
  await axiosInstance.delete(
    `/projects/suppliers/${encodeURIComponent(supplierId)}`
  )
}

// ── Procurement requests ──────────────────────────────────────────

function toRequest(row: ProcurementRequestResponse): ProcurementRequest {
  return {
    id: row.request_id,
    projectId: row.project_id,
    requestedBy: row.requested_by,
    item: row.item,
    qty: toNumber(row.qty),
    unit: row.unit || null,
    purpose: row.purpose || null,
    urgency: row.urgency,
    status: row.status,
    approvedBy: row.approved_by || null,
    approvedAt: row.approved_at ? toIsoDateTime(row.approved_at) : null,
    decisionReason: row.decision_reason || null,
    createdAt: toIsoDateTime(row.created_at),
    updatedAt: toIsoDateTime(row.updated_at),
  }
}

/** Procurement requests, newest and most urgent first. */
export async function listProcurementRequests(
  filters: ProcurementRequestFilters = {}
) {
  const response = await axiosInstance.get<ProcurementRequestResponse[]>(
    "/projects/procurement",
    {
      params: {
        project_id: filters.projectId || undefined,
        status: filters.status || undefined,
        urgency: filters.urgency || undefined,
      },
    }
  )
  return response.data.map(toRequest)
}

/** Raises a procurement request. It starts as a Draft. */
export async function createProcurementRequest(
  values: ProcurementRequestFormValues
) {
  const payload: ProcurementRequestCreatePayload = {
    project_id: values.projectId,
    item: values.item,
    qty: values.qty,
    urgency: values.urgency,
    ...(values.unit ? { unit: values.unit } : {}),
    ...(values.purpose ? { purpose: values.purpose } : {}),
  }
  const response = await axiosInstance.post<ProcurementRequestResponse>(
    "/projects/procurement",
    payload
  )
  return toRequest(response.data)
}

/** Saves changes to a request. Empty unit and purpose are sent as "". */
export async function updateProcurementRequest(
  requestId: string,
  values: ProcurementRequestFormValues
) {
  const payload: ProcurementRequestUpdatePayload = {
    item: values.item,
    qty: values.qty,
    unit: values.unit,
    purpose: values.purpose,
    urgency: values.urgency,
  }
  const response = await axiosInstance.patch<ProcurementRequestResponse>(
    `/projects/procurement/${encodeURIComponent(requestId)}`,
    payload
  )
  return toRequest(response.data)
}

/** Draft → PendingApproval. */
export async function submitProcurementRequest(requestId: string) {
  const response = await axiosInstance.post<ProcurementRequestResponse>(
    `/projects/procurement/${encodeURIComponent(requestId)}/submit`
  )
  return toRequest(response.data)
}

/** PendingApproval → Approved. */
export async function approveProcurementRequest(
  requestId: string,
  reason?: string
) {
  const response = await axiosInstance.post<ProcurementRequestResponse>(
    `/projects/procurement/${encodeURIComponent(requestId)}/approve`,
    null,
    { params: { reason } }
  )
  return toRequest(response.data)
}

/** PendingApproval → Rejected. */
export async function rejectProcurementRequest(
  requestId: string,
  reason?: string
) {
  const response = await axiosInstance.post<ProcurementRequestResponse>(
    `/projects/procurement/${encodeURIComponent(requestId)}/reject`,
    null,
    { params: { reason } }
  )
  return toRequest(response.data)
}

/** Removes a request, along with its quotations. */
export async function deleteProcurementRequest(requestId: string) {
  await axiosInstance.delete(
    `/projects/procurement/${encodeURIComponent(requestId)}`
  )
}

// ── Quotations ────────────────────────────────────────────────────

function toQuotation(row: QuotationResponse): Quotation {
  return {
    id: row.quotation_id,
    requestId: row.request_id,
    supplierId: row.supplier_id || null,
    supplierName: row.supplier_name || null,
    amount: toNumber(row.amount),
    leadTimeDays: toNullableNumber(row.lead_time_days),
    validUntil: row.valid_until || null,
    notes: row.notes || null,
    documentUrl: row.document_url || null,
    selected: Boolean(row.selected),
    createdAt: toIsoDateTime(row.created_at),
  }
}

/** A request's quotations, cheapest first. */
export async function listQuotations(requestId: string) {
  const response = await axiosInstance.get<QuotationResponse[]>(
    `/projects/procurement/${encodeURIComponent(requestId)}/quotations`
  )
  return response.data.map(toQuotation)
}

/** Adds a supplier's quote to a request. */
export async function createQuotation(
  requestId: string,
  values: QuotationFormValues
) {
  const payload: QuotationPayload = {
    amount: values.amount,
    ...(values.supplierId ? { supplier_id: values.supplierId } : {}),
    ...(values.supplierName ? { supplier_name: values.supplierName } : {}),
    ...(values.leadTimeDays !== null
      ? { lead_time_days: values.leadTimeDays }
      : {}),
    ...(values.validUntil ? { valid_until: values.validUntil } : {}),
    ...(values.notes ? { notes: values.notes } : {}),
    ...(values.documentUrl ? { document_url: values.documentUrl } : {}),
  }
  const response = await axiosInstance.post<QuotationResponse>(
    `/projects/procurement/${encodeURIComponent(requestId)}/quotations`,
    payload
  )
  return toQuotation(response.data)
}

/**
 * Saves changes to a quotation. Empty notes and document URL clear those
 * fields; the API can't clear a lead time or valid-until date.
 */
export async function updateQuotation(
  quotationId: string,
  values: QuotationFormValues
) {
  const payload: QuotationPayload = {
    amount: values.amount,
    notes: values.notes || null,
    document_url: values.documentUrl || null,
    supplier_id: values.supplierId || null,
    supplier_name: values.supplierName || null,
    lead_time_days: values.leadTimeDays,
    valid_until: values.validUntil || null,
  }
  const response = await axiosInstance.patch<QuotationResponse>(
    `/projects/quotations/${encodeURIComponent(quotationId)}`,
    payload
  )
  return toQuotation(response.data)
}

/** Marks this quotation as the winning one and clears any other selection. */
export async function selectQuotation(quotationId: string) {
  const response = await axiosInstance.post<QuotationResponse>(
    `/projects/quotations/${encodeURIComponent(quotationId)}/select`
  )
  return toQuotation(response.data)
}

/** Removes a quotation from its request. */
export async function deleteQuotation(quotationId: string) {
  await axiosInstance.delete(
    `/projects/quotations/${encodeURIComponent(quotationId)}`
  )
}

// ── Purchase orders ───────────────────────────────────────────────

function toPurchaseOrder(row: PurchaseOrderResponse): PurchaseOrder {
  return {
    id: row.po_id,
    number: row.po_number,
    projectId: row.project_id,
    supplierId: row.supplier_id || null,
    quotationId: row.quotation_id || null,
    items: toItems(row.items),
    totalAmount: toNumber(row.total_amount),
    status: row.status,
    issuedBy: row.issued_by,
    issuedAt: toIsoDateTime(row.issued_at),
    expectedDelivery: row.expected_delivery || null,
    createdAt: toIsoDateTime(row.created_at),
  }
}

/** Purchase orders, newest first, optionally by project and status. */
export async function listPurchaseOrders(filters: PurchaseOrderFilters = {}) {
  const response = await axiosInstance.get<PurchaseOrderResponse[]>(
    "/projects/purchase-orders",
    {
      params: {
        project_id: filters.projectId || undefined,
        status: filters.status || undefined,
      },
    }
  )
  return response.data.map(toPurchaseOrder)
}

/** Creates a purchase order. Leave the number blank to let the API number it. */
export async function createPurchaseOrder(values: PurchaseOrderFormValues) {
  const payload: PurchaseOrderCreatePayload = {
    project_id: values.projectId,
    items: values.items,
    total_amount: values.totalAmount,
    ...(values.poNumber ? { po_number: values.poNumber } : {}),
    ...(values.supplierId ? { supplier_id: values.supplierId } : {}),
    ...(values.quotationId ? { quotation_id: values.quotationId } : {}),
    ...(values.expectedDelivery
      ? { expected_delivery: values.expectedDelivery }
      : {}),
  }
  const response = await axiosInstance.post<PurchaseOrderResponse>(
    "/projects/purchase-orders",
    payload
  )
  return toPurchaseOrder(response.data)
}

/**
 * Saves changes to a purchase order. The API accepts a status transition only
 * when it is valid for the order's current status.
 */
export async function updatePurchaseOrder(
  purchaseOrderId: string,
  values: PurchaseOrderFormValues
) {
  const payload: PurchaseOrderUpdatePayload = {
    items: values.items,
    total_amount: values.totalAmount,
    supplier_id: values.supplierId || null,
    status: values.status as PurchaseOrderStatus,
    expected_delivery: values.expectedDelivery || null,
  }
  const response = await axiosInstance.patch<PurchaseOrderResponse>(
    `/projects/purchase-orders/${encodeURIComponent(purchaseOrderId)}`,
    payload
  )
  return toPurchaseOrder(response.data)
}

/** Marks a purchase order as fully delivered. */
export async function markPurchaseOrderDelivered(purchaseOrderId: string) {
  const response = await axiosInstance.post<PurchaseOrderResponse>(
    `/projects/purchase-orders/${encodeURIComponent(purchaseOrderId)}/delivered`
  )
  return toPurchaseOrder(response.data)
}

/** Removes a purchase order. */
export async function deletePurchaseOrder(purchaseOrderId: string) {
  await axiosInstance.delete(
    `/projects/purchase-orders/${encodeURIComponent(purchaseOrderId)}`
  )
}

/**
 * Reads a PO or GRN's free-form items into editable lines. Unknown shapes fall
 * back to the common keys; an empty list still gets one blank row.
 */
export function toItemLines(items: ProcurementItem[]): ProcurementItemLine[] {
  const lines = items.map((item) => {
    const name =
      typeof item.item === "string"
        ? item.item
        : typeof item.name === "string"
          ? item.name
          : typeof item.description === "string"
            ? item.description
            : ""
    const qty =
      typeof item.qty === "number"
        ? item.qty
        : typeof item.quantity === "number"
          ? item.quantity
          : 1
    const unit = typeof item.unit === "string" ? item.unit : ""
    return { item: name, qty, unit }
  })

  return lines.length > 0 ? lines : [{ item: "", qty: 1, unit: "" }]
}

// ── Goods received notes ──────────────────────────────────────────

function toGrn(row: GrnResponse): Grn {
  return {
    id: row.grn_id,
    number: row.grn_number,
    purchaseOrderId: row.purchase_order_id || null,
    projectId: row.project_id,
    receivedBy: row.received_by,
    receivedAt: toIsoDateTime(row.received_at),
    items: toItems(row.items),
    photoUrls: Array.isArray(row.photo_urls)
      ? row.photo_urls.filter((url): url is string => typeof url === "string")
      : [],
    storeUpdated: Boolean(row.store_updated),
    createdAt: toIsoDateTime(row.created_at),
  }
}

/** Goods received notes, newest first. */
export async function listGrns(filters: GrnFilters = {}) {
  const response = await axiosInstance.get<GrnResponse[]>("/projects/grns", {
    params: {
      project_id: filters.projectId || undefined,
      purchase_order_id: filters.purchaseOrderId || undefined,
    },
  })
  return response.data.map(toGrn)
}

/** Splits the form's one-URL-per-line photo list. */
function splitPhotoUrls(value: string) {
  return value
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter(Boolean)
}

/** Records a delivery, optionally adding the quantities to project stock. */
export async function createGrn(values: GrnFormValues) {
  const photoUrls = splitPhotoUrls(values.photoUrls)
  const payload: GrnCreatePayload = {
    project_id: values.projectId,
    items: values.items,
    update_store: values.updateStore,
    ...(values.purchaseOrderId
      ? { purchase_order_id: values.purchaseOrderId }
      : {}),
    ...(photoUrls.length > 0 ? { photo_urls: photoUrls } : {}),
  }
  const response = await axiosInstance.post<GrnResponse>(
    "/projects/grns",
    payload
  )
  return toGrn(response.data)
}

/** Removes a goods received note. It does not reverse a stock update. */
export async function deleteGrn(grnId: string) {
  await axiosInstance.delete(`/projects/grns/${encodeURIComponent(grnId)}`)
}
