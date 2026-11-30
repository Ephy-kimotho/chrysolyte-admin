"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  createInvoice,
  deleteBudget,
  deleteInvoice,
  downloadInvoicePdf,
  getBudget,
  listInvoices,
  saveBudget,
  updateInvoice,
} from "@/lib/api/finance"
import { notifyError, notifySuccess } from "@/lib/notify"
import { saveBlob } from "@/lib/download"
import type {
  BudgetInput,
  InvoiceInput,
  InvoiceUpdateInput,
} from "@/lib/types/finance"

export const financeKeys = {
  all: ["finance"] as const,
  budget: (projectId: string) =>
    ["finance", "budget", projectId] as const,
  invoices: (projectId?: string) =>
    ["finance", "invoices", projectId ?? "all"] as const,
}

export function useBudget(projectId: string | undefined) {
  return useQuery({
    queryKey: financeKeys.budget(projectId ?? ""),
    queryFn: () => getBudget(projectId!),
    enabled: Boolean(projectId),
    retry: (count, error) => {
      // 404 simply means this project has no budget yet.
      if (
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        (error as { response?: { status?: number } }).response?.status === 404
      ) {
        return false
      }
      return count < 2
    },
  })
}

export function useSaveBudget() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: BudgetInput) => saveBudget(values),
    onSuccess: (_row, values) => {
      void queryClient.invalidateQueries({
        queryKey: financeKeys.budget(values.project_id),
      })
      notifySuccess("Budget saved")
    },
    onError: (error) => notifyError("Couldn't save the budget", error),
  })
}

export function useDeleteBudget() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (projectId: string) => deleteBudget(projectId),
    onSuccess: (_result, projectId) => {
      void queryClient.invalidateQueries({
        queryKey: financeKeys.budget(projectId),
      })
      notifySuccess("Budget removed")
    },
    onError: (error) => notifyError("Couldn't remove the budget", error),
  })
}

export function useInvoices(projectId?: string) {
  return useQuery({
    queryKey: financeKeys.invoices(projectId),
    queryFn: () => listInvoices(projectId),
    placeholderData: (previous) => previous,
  })
}

export function useCreateInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (values: InvoiceInput) => createInvoice(values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: financeKeys.all })
      notifySuccess("Invoice created")
    },
    onError: (error) => notifyError("Couldn't create the invoice", error),
  })
}

export function useUpdateInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      invoiceId,
      values,
    }: {
      invoiceId: string
      values: InvoiceUpdateInput
    }) => updateInvoice(invoiceId, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: financeKeys.all })
      notifySuccess("Invoice updated")
    },
    onError: (error) => notifyError("Couldn't update the invoice", error),
  })
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (invoiceId: string) => deleteInvoice(invoiceId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: financeKeys.all })
      notifySuccess("Invoice deleted")
    },
    onError: (error) => notifyError("Couldn't delete the invoice", error),
  })
}

export function useDownloadInvoicePdf() {
  return useMutation({
    mutationFn: (invoice: { id: string; number: string }) =>
      downloadInvoicePdf(invoice.id).then((blob) => ({ blob, invoice })),
    onSuccess: ({ blob, invoice }) => {
      saveBlob(blob, `${invoice.number}.pdf`)
    },
    onError: (error) => notifyError("Couldn't download the invoice PDF", error),
  })
}
