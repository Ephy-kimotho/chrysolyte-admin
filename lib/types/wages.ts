import type { z } from "zod"

import type { createWageSchema } from "@/lib/schemas/wages"

export const wageStatuses = ["Due Friday", "Paid"] as const

export type WageStatus = (typeof wageStatuses)[number]

/** A wage record as `GET /people/wages/{project_id}` returns it. Amounts are in KES. */
export type WageResponse = {
  wage_id: string
  project_id: string
  staff_id: string
  /** ISO date (yyyy-MM-dd) of the Sunday the week starts on. */
  week_start: string
  days_worked: number
  daily_rate: number
  overtime: number
  advance: number
  deductions: number
  /** Days worked × daily rate, plus overtime. */
  gross: number
  /** Gross minus advance and deductions. */
  net: number
  paid: boolean
  paid_at: string | null
  created_at: string
}

/** One worker's wages for a Sunday-to-Friday week. */
export type WageRecord = {
  id: string
  projectId: string
  staffId: string
  /** ISO date (yyyy-MM-dd) of the Sunday the week starts on. */
  weekStart: string
  daysWorked: number
  dailyRate: number
  overtime: number
  /** Paid early, deducted from the gross. */
  advance: number
  deductions: number
  /** Days worked × daily rate, plus overtime. */
  gross: number
  /** Gross minus advance and deductions. */
  net: number
  paid: boolean
  /** ISO date and time, or null while unpaid. */
  paidAt: string | null
  createdAt: string
}

export type CreateWageFormInput = z.input<typeof createWageSchema>

export type CreateWageFormValues = z.output<typeof createWageSchema>

/** Body of `POST /people/wages`. Saving the same staff, project and week updates it. */
export type CreateWagePayload = {
  staff_id: string
  project_id: string
  /** ISO date (yyyy-MM-dd) of a Sunday. */
  week_start: string
  days_worked: number
  daily_rate: number
  overtime: number
  advance: number
  deductions: number
}
