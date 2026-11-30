export type Budget = {
  id: string
  projectId: string
  totalBudget: number
  contingency: number
  notes: string | null
  createdAt: string
  updatedAt: string
}

export type BudgetResponse = {
  budget_id: string
  project_id: string
  total_budget: number
  contingency: number
  notes: string | null
  created_at: string
  updated_at: string
}

export type BudgetInput = {
  project_id: string
  total_budget: number
  contingency?: number
  notes?: string
}

export type InvoiceStatus = "Draft" | "Sent" | "Paid" | "Overdue" | "Cancelled"

export type Invoice = {
  id: string
  projectId: string
  invoiceNumber: string
  invoiceDate: string
  dueDate: string | null
  amount: number
  description: string | null
  status: InvoiceStatus
  paidAt: string | null
  createdBy: string
  createdAt: string
}

export type InvoiceResponse = {
  invoice_id: string
  project_id: string
  invoice_number: string
  invoice_date: string
  due_date: string | null
  amount: number
  description: string | null
  status: InvoiceStatus
  paid_at: string | null
  created_by: string
  created_at: string
}

export type InvoiceInput = {
  project_id: string
  invoice_number: string
  invoice_date?: string
  due_date?: string
  amount: number
  description?: string
}

export type InvoiceUpdateInput = {
  due_date?: string | null
  amount?: number
  description?: string | null
  status?: InvoiceStatus
}

export const invoiceStatuses: InvoiceStatus[] = [
  "Draft",
  "Sent",
  "Paid",
  "Overdue",
  "Cancelled",
]
