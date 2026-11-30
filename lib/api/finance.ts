"use client"

import { axiosInstance } from "@/lib/axios"
import type {
  Budget,
  BudgetInput,
  BudgetResponse,
  Invoice,
  InvoiceInput,
  InvoiceResponse,
  InvoiceUpdateInput,
} from "@/lib/types/finance"

function toBudget(row: BudgetResponse): Budget {
  return {
    id: row.budget_id,
    projectId: row.project_id,
    totalBudget: row.total_budget,
    contingency: row.contingency,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function getBudget(projectId: string) {
  const response = await axiosInstance.get<BudgetResponse>(
    `/finance/budgets/${encodeURIComponent(projectId)}`
  )
  return toBudget(response.data)
}

export async function saveBudget(values: BudgetInput) {
  const response = await axiosInstance.post<BudgetResponse>(
    "/finance/budgets",
    values
  )
  return toBudget(response.data)
}

export async function deleteBudget(projectId: string) {
  await axiosInstance.delete(
    `/finance/budgets/${encodeURIComponent(projectId)}`
  )
}

function toInvoice(row: InvoiceResponse): Invoice {
  return {
    id: row.invoice_id,
    projectId: row.project_id,
    invoiceNumber: row.invoice_number,
    invoiceDate: row.invoice_date,
    dueDate: row.due_date,
    amount: row.amount,
    description: row.description,
    status: row.status,
    paidAt: row.paid_at,
    createdBy: row.created_by,
    createdAt: row.created_at,
  }
}

export async function listInvoices(projectId?: string) {
  const response = await axiosInstance.get<InvoiceResponse[]>(
    "/finance/invoices",
    { params: projectId ? { project_id: projectId } : undefined }
  )
  return response.data
    .map(toInvoice)
    .sort((a, b) => b.invoiceDate.localeCompare(a.invoiceDate))
}

export async function createInvoice(values: InvoiceInput) {
  const response = await axiosInstance.post<InvoiceResponse>(
    "/finance/invoices",
    values
  )
  return toInvoice(response.data)
}

export async function updateInvoice(
  invoiceId: string,
  values: InvoiceUpdateInput
) {
  const response = await axiosInstance.patch<InvoiceResponse>(
    `/finance/invoices/${encodeURIComponent(invoiceId)}`,
    values
  )
  return toInvoice(response.data)
}

export async function deleteInvoice(invoiceId: string) {
  await axiosInstance.delete(
    `/finance/invoices/${encodeURIComponent(invoiceId)}`
  )
}

export async function downloadInvoicePdf(invoiceId: string) {
  const response = await axiosInstance.get<Blob>(
    `/finance/invoices/${encodeURIComponent(invoiceId)}/pdf`,
    { responseType: "blob" }
  )
  return response.data
}

export async function downloadWagePdf(wageId: string) {
  const response = await axiosInstance.get<Blob>(
    `/finance/wages/${encodeURIComponent(wageId)}/pdf`,
    { responseType: "blob" }
  )
  return response.data
}
