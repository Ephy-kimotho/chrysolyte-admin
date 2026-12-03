import { isValid, parseISO } from "date-fns"
import { z } from "zod"

import {
  procurementUrgencies,
  purchaseOrderStatuses,
} from "@/lib/types/procurement"

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function optionalDate(label: string) {
  return z
    .string()
    .refine(
      (value) => !value || isValid(parseISO(value)),
      `Enter a valid ${label}`
    )
}

export const supplierSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the supplier's name")
    .max(200, "Keep the name under 200 characters"),
  contact: z.string().trim().max(200, "Keep the contact under 200 characters"),
  phone: z.string().trim().max(30, "Keep the phone number under 30 characters"),
  email: z
    .string()
    .trim()
    .max(255, "Keep the email under 255 characters")
    .refine(
      (value) => !value || emailPattern.test(value),
      "Enter a valid email address"
    ),
  address: z.string().trim(),
  /** Comma-separated in the form, sent as a list. */
  categories: z.string().trim(),
})

export const procurementRequestSchema = z.object({
  projectId: z.string().min(1, "Choose a project"),
  item: z
    .string()
    .trim()
    .min(1, "Enter the item")
    .max(300, "Keep the item under 300 characters"),
  qty: z
    .number("Enter the quantity")
    .positive("The quantity must be more than 0"),
  unit: z.string().trim().max(50, "Keep the unit under 50 characters"),
  purpose: z.string().trim(),
  urgency: z.enum(procurementUrgencies, "Choose the urgency"),
})

export const quotationSchema = z.object({
  supplierId: z.string(),
  /** Used when the supplier isn't in the directory yet. */
  supplierName: z
    .string()
    .trim()
    .max(200, "Keep the supplier name under 200 characters"),
  amount: z
    .number("Enter the quoted amount")
    .nonnegative("The amount can't be negative"),
  leadTimeDays: z
    .number("Enter the lead time in days")
    .int("Use whole days")
    .nonnegative("The lead time can't be negative")
    .nullable(),
  validUntil: optionalDate("valid-until date"),
  notes: z.string().trim(),
  documentUrl: z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true
      try {
        new URL(value)
        return true
      } catch {
        return false
      }
    }, "Enter a valid URL, including https://"),
})

export const itemLineSchema = z.object({
  item: z.string().trim().min(1, "Enter the item"),
  qty: z
    .number("Enter the quantity")
    .positive("The quantity must be more than 0"),
  unit: z.string().trim().max(50, "Keep the unit under 50 characters"),
})

export const purchaseOrderSchema = z.object({
  projectId: z.string().min(1, "Choose a project"),
  poNumber: z.string().trim().max(30, "Keep the PO number under 30 characters"),
  supplierId: z.string(),
  /** Used only to narrow the quotation list; not sent to the API. */
  requestId: z.string(),
  quotationId: z.string(),
  expectedDelivery: optionalDate("expected delivery date"),
  items: z.array(itemLineSchema).min(1, "Add at least one item"),
  totalAmount: z
    .number("Enter the total amount in KES")
    .nonnegative("The total can't be negative"),
  /** Only edited after the order is issued. */
  status: z.enum(purchaseOrderStatuses, "Choose the status").optional(),
})

export const grnSchema = z.object({
  projectId: z.string().min(1, "Choose a project"),
  purchaseOrderId: z.string(),
  items: z.array(itemLineSchema).min(1, "Add at least one item"),
  /** One URL per line in the form. */
  photoUrls: z.string().trim(),
  updateStore: z.boolean(),
})
