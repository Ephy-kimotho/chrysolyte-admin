import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { projectStoreItemsQueryKey } from "@/hooks/use-project-store-items"
import * as procurementApi from "@/lib/api/procurement"
import { formatCurrency } from "@/lib/format"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  Grn,
  GrnFilters,
  GrnFormValues,
  ProcurementRequest,
  ProcurementRequestFilters,
  ProcurementRequestFormValues,
  PurchaseOrder,
  PurchaseOrderFilters,
  PurchaseOrderFormValues,
  Quotation,
  QuotationFormValues,
  Supplier,
  SupplierFilters,
  SupplierFormValues,
} from "@/lib/types/procurement"

type QueryOptions = {
  /** False skips the request, e.g. until a project is chosen. */
  enabled?: boolean
}

const suppliersPrefix = ["procurement-suppliers"] as const
const requestsPrefix = ["procurement-requests"] as const
const quotationsPrefix = ["procurement-quotations"] as const
const purchaseOrdersPrefix = ["procurement-purchase-orders"] as const
const grnsPrefix = ["procurement-grns"] as const

export function suppliersQueryKey(filters: SupplierFilters = {}) {
  return [...suppliersPrefix, filters] as const
}

export function procurementRequestsQueryKey(
  filters: ProcurementRequestFilters = {}
) {
  return [...requestsPrefix, filters] as const
}

export function quotationsQueryKey(requestId: string) {
  return [...quotationsPrefix, requestId] as const
}

export function purchaseOrdersQueryKey(filters: PurchaseOrderFilters = {}) {
  return [...purchaseOrdersPrefix, filters] as const
}

export function grnsQueryKey(filters: GrnFilters = {}) {
  return [...grnsPrefix, filters] as const
}

// ── Queries ───────────────────────────────────────────────────────

/** The supplier directory, optionally narrowed by a search. */
export function useSuppliers(
  filters: SupplierFilters = {},
  { enabled = true }: QueryOptions = {}
) {
  return useQuery({
    queryKey: suppliersQueryKey(filters),
    queryFn: () => procurementApi.listSuppliers(filters),
    enabled,
  })
}

/** Procurement requests, optionally by project, status and urgency. */
export function useProcurementRequests(
  filters: ProcurementRequestFilters = {},
  { enabled = true }: QueryOptions = {}
) {
  return useQuery({
    queryKey: procurementRequestsQueryKey(filters),
    queryFn: () => procurementApi.listProcurementRequests(filters),
    enabled,
  })
}

/** The quotations on one request, cheapest first. */
export function useQuotations(
  requestId: string,
  { enabled = true }: QueryOptions = {}
) {
  return useQuery({
    queryKey: quotationsQueryKey(requestId),
    queryFn: () => procurementApi.listQuotations(requestId),
    enabled: enabled && Boolean(requestId),
  })
}

/** Purchase orders, optionally by project and status. */
export function usePurchaseOrders(
  filters: PurchaseOrderFilters = {},
  { enabled = true }: QueryOptions = {}
) {
  return useQuery({
    queryKey: purchaseOrdersQueryKey(filters),
    queryFn: () => procurementApi.listPurchaseOrders(filters),
    enabled,
  })
}

/** Goods received notes, optionally by project or purchase order. */
export function useGrns(
  filters: GrnFilters = {},
  { enabled = true }: QueryOptions = {}
) {
  return useQuery({
    queryKey: grnsQueryKey(filters),
    queryFn: () => procurementApi.listGrns(filters),
    enabled,
  })
}

// ── Supplier mutations ────────────────────────────────────────────

interface CreateSupplierOptions {
  data: SupplierFormValues
}

/** Adds a supplier to the directory. */
export function useCreateSupplier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data }: CreateSupplierOptions) =>
      procurementApi.createSupplier(data),
    onSuccess: (supplier) => {
      notifySuccess(
        "Supplier added",
        `${supplier.name} is now in the directory.`
      )
      return queryClient.invalidateQueries({ queryKey: suppliersPrefix })
    },
    onError: (error) => notifyError("Couldn't add the supplier", error),
  })
}

interface UpdateSupplierOptions {
  supplier: Pick<Supplier, "id" | "name">
  data: SupplierFormValues
}

/** Saves changes to a supplier. */
export function useUpdateSupplier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ supplier, data }: UpdateSupplierOptions) =>
      procurementApi.updateSupplier(supplier.id, data),
    onSuccess: (supplier) => {
      notifySuccess("Supplier updated", `${supplier.name} has been saved.`)
      return queryClient.invalidateQueries({ queryKey: suppliersPrefix })
    },
    onError: (error) => notifyError("Couldn't update the supplier", error),
  })
}

interface DeleteSupplierOptions {
  supplier: Pick<Supplier, "id" | "name">
}

/** Removes a supplier from the directory. */
export function useDeleteSupplier() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ supplier }: DeleteSupplierOptions) =>
      procurementApi.deleteSupplier(supplier.id),
    onSuccess: (_, { supplier }) => {
      notifySuccess("Supplier deleted", `${supplier.name} has been removed.`)
      return queryClient.invalidateQueries({ queryKey: suppliersPrefix })
    },
    onError: (error) => notifyError("Couldn't delete the supplier", error),
  })
}

// ── Request mutations ─────────────────────────────────────────────

interface CreateRequestOptions {
  data: ProcurementRequestFormValues
}

/** Raises a procurement request as a Draft. */
export function useCreateProcurementRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data }: CreateRequestOptions) =>
      procurementApi.createProcurementRequest(data),
    onSuccess: (request) => {
      notifySuccess("Request created", `${request.item} is ready to submit.`)
      return queryClient.invalidateQueries({ queryKey: requestsPrefix })
    },
    onError: (error) => notifyError("Couldn't create the request", error),
  })
}

interface UpdateRequestOptions {
  request: Pick<ProcurementRequest, "id" | "item">
  data: ProcurementRequestFormValues
}

/** Saves changes to a request. */
export function useUpdateProcurementRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ request, data }: UpdateRequestOptions) =>
      procurementApi.updateProcurementRequest(request.id, data),
    onSuccess: (request) => {
      notifySuccess("Request updated", `${request.item} has been saved.`)
      return queryClient.invalidateQueries({ queryKey: requestsPrefix })
    },
    onError: (error) => notifyError("Couldn't update the request", error),
  })
}

interface RequestDecisionOptions {
  request: Pick<ProcurementRequest, "id" | "item">
  reason?: string
}

/** Submits a Draft for approval. */
export function useSubmitProcurementRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ request }: RequestDecisionOptions) =>
      procurementApi.submitProcurementRequest(request.id),
    onSuccess: (request) => {
      notifySuccess(
        "Request submitted",
        `${request.item} is waiting for approval.`
      )
      return queryClient.invalidateQueries({ queryKey: requestsPrefix })
    },
    onError: (error) => notifyError("Couldn't submit the request", error),
  })
}

/** Approves a request that is waiting for a decision. */
export function useApproveProcurementRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ request, reason }: RequestDecisionOptions) =>
      procurementApi.approveProcurementRequest(request.id, reason),
    onSuccess: (request) => {
      notifySuccess(
        "Request approved",
        `${request.item} can now be quoted and ordered.`
      )
      return queryClient.invalidateQueries({ queryKey: requestsPrefix })
    },
    onError: (error) => notifyError("Couldn't approve the request", error),
  })
}

/** Rejects a request that is waiting for a decision. */
export function useRejectProcurementRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ request, reason }: RequestDecisionOptions) =>
      procurementApi.rejectProcurementRequest(request.id, reason),
    onSuccess: (request) => {
      notifySuccess("Request rejected", `${request.item} was sent back.`)
      return queryClient.invalidateQueries({ queryKey: requestsPrefix })
    },
    onError: (error) => notifyError("Couldn't reject the request", error),
  })
}

interface DeleteRequestOptions {
  request: Pick<ProcurementRequest, "id" | "item">
}

/** Removes a request and its quotations. */
export function useDeleteProcurementRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ request }: DeleteRequestOptions) =>
      procurementApi.deleteProcurementRequest(request.id),
    onSuccess: (_, { request }) => {
      notifySuccess("Request deleted", `${request.item} has been removed.`)
      return queryClient.invalidateQueries({ queryKey: requestsPrefix })
    },
    onError: (error) => notifyError("Couldn't delete the request", error),
  })
}

// ── Quotation mutations ───────────────────────────────────────────

interface CreateQuotationOptions {
  request: Pick<ProcurementRequest, "id" | "item">
  data: QuotationFormValues
}

/** Adds a quote to a request. */
export function useCreateQuotation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ request, data }: CreateQuotationOptions) =>
      procurementApi.createQuotation(request.id, data),
    onSuccess: (quotation, { request }) => {
      notifySuccess(
        "Quotation added",
        `${formatCurrency(quotation.amount)} for ${request.item}.`
      )
      return queryClient.invalidateQueries({ queryKey: quotationsPrefix })
    },
    onError: (error) => notifyError("Couldn't add the quotation", error),
  })
}

interface UpdateQuotationOptions {
  quotation: Pick<Quotation, "id" | "requestId">
  data: QuotationFormValues
}

/** Saves changes to a quotation. */
export function useUpdateQuotation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ quotation, data }: UpdateQuotationOptions) =>
      procurementApi.updateQuotation(quotation.id, data),
    onSuccess: (quotation) => {
      notifySuccess(
        "Quotation updated",
        `${formatCurrency(quotation.amount)} has been saved.`
      )
      return queryClient.invalidateQueries({ queryKey: quotationsPrefix })
    },
    onError: (error) => notifyError("Couldn't update the quotation", error),
  })
}

interface SelectQuotationOptions {
  quotation: Pick<Quotation, "id" | "requestId">
}

/** Marks a quotation as the winning one. */
export function useSelectQuotation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ quotation }: SelectQuotationOptions) =>
      procurementApi.selectQuotation(quotation.id),
    onSuccess: (quotation) => {
      notifySuccess(
        "Quotation selected",
        `${formatCurrency(quotation.amount)} is now the winning quote.`
      )
      return queryClient.invalidateQueries({ queryKey: quotationsPrefix })
    },
    onError: (error) => notifyError("Couldn't select the quotation", error),
  })
}

interface DeleteQuotationOptions {
  quotation: Pick<Quotation, "id" | "requestId" | "amount">
}

/** Removes a quotation from its request. */
export function useDeleteQuotation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ quotation }: DeleteQuotationOptions) =>
      procurementApi.deleteQuotation(quotation.id),
    onSuccess: (_, { quotation }) => {
      notifySuccess(
        "Quotation deleted",
        `${formatCurrency(quotation.amount)} has been removed.`
      )
      return queryClient.invalidateQueries({ queryKey: quotationsPrefix })
    },
    onError: (error) => notifyError("Couldn't delete the quotation", error),
  })
}

// ── Purchase order mutations ──────────────────────────────────────

interface CreatePurchaseOrderOptions {
  data: PurchaseOrderFormValues
}

/** Issues a purchase order. */
export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data }: CreatePurchaseOrderOptions) =>
      procurementApi.createPurchaseOrder(data),
    onSuccess: (purchaseOrder) => {
      notifySuccess(
        "Purchase order created",
        `${purchaseOrder.number} has been issued.`
      )
      return queryClient.invalidateQueries({
        queryKey: purchaseOrdersPrefix,
      })
    },
    onError: (error) =>
      notifyError("Couldn't create the purchase order", error),
  })
}

interface UpdatePurchaseOrderOptions {
  purchaseOrder: Pick<PurchaseOrder, "id" | "number">
  data: PurchaseOrderFormValues
}

/** Saves changes to a purchase order. */
export function useUpdatePurchaseOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ purchaseOrder, data }: UpdatePurchaseOrderOptions) =>
      procurementApi.updatePurchaseOrder(purchaseOrder.id, data),
    onSuccess: (purchaseOrder) => {
      notifySuccess(
        "Purchase order updated",
        `${purchaseOrder.number} has been saved.`
      )
      return queryClient.invalidateQueries({
        queryKey: purchaseOrdersPrefix,
      })
    },
    onError: (error) =>
      notifyError("Couldn't update the purchase order", error),
  })
}

interface DeliverPurchaseOrderOptions {
  purchaseOrder: Pick<PurchaseOrder, "id" | "number">
}

/** Marks a purchase order as fully delivered. */
export function useMarkPurchaseOrderDelivered() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ purchaseOrder }: DeliverPurchaseOrderOptions) =>
      procurementApi.markPurchaseOrderDelivered(purchaseOrder.id),
    onSuccess: (purchaseOrder) => {
      notifySuccess(
        "Purchase order delivered",
        `${purchaseOrder.number} is now fully delivered.`
      )
      return queryClient.invalidateQueries({
        queryKey: purchaseOrdersPrefix,
      })
    },
    onError: (error) =>
      notifyError("Couldn't mark the order as delivered", error),
  })
}

interface DeletePurchaseOrderOptions {
  purchaseOrder: Pick<PurchaseOrder, "id" | "number">
}

/** Removes a purchase order. */
export function useDeletePurchaseOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ purchaseOrder }: DeletePurchaseOrderOptions) =>
      procurementApi.deletePurchaseOrder(purchaseOrder.id),
    onSuccess: (_, { purchaseOrder }) => {
      notifySuccess(
        "Purchase order deleted",
        `${purchaseOrder.number} has been removed.`
      )
      return queryClient.invalidateQueries({
        queryKey: purchaseOrdersPrefix,
      })
    },
    onError: (error) =>
      notifyError("Couldn't delete the purchase order", error),
  })
}

// ── Goods received note mutations ─────────────────────────────────

interface CreateGrnOptions {
  data: GrnFormValues
}

/** Records a delivery as a goods received note. */
export function useCreateGrn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data }: CreateGrnOptions) => procurementApi.createGrn(data),
    onSuccess: (grn, { data }) => {
      notifySuccess(
        "Goods received note created",
        `${grn.number} was recorded${
          grn.storeUpdated ? " and project stock was updated" : ""
        }.`
      )
      void queryClient.invalidateQueries({ queryKey: grnsPrefix })
      // A GRN can move its purchase order to PartialDelivery.
      void queryClient.invalidateQueries({ queryKey: purchaseOrdersPrefix })
      if (data.updateStore) {
        void queryClient.invalidateQueries({
          queryKey: projectStoreItemsQueryKey(data.projectId),
        })
      }
    },
    onError: (error) =>
      notifyError("Couldn't record the goods received note", error),
  })
}

interface DeleteGrnOptions {
  grn: Pick<Grn, "id" | "number">
}

/** Removes a goods received note. This does not reverse a stock update. */
export function useDeleteGrn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ grn }: DeleteGrnOptions) => procurementApi.deleteGrn(grn.id),
    onSuccess: (_, { grn }) => {
      notifySuccess(
        "Goods received note deleted",
        `${grn.number} has been removed.`
      )
      return queryClient.invalidateQueries({ queryKey: grnsPrefix })
    },
    onError: (error) =>
      notifyError("Couldn't delete the goods received note", error),
  })
}
