import { axiosInstance } from "@/lib/axios"
import type {
  CreateWageFormValues,
  CreateWagePayload,
  WageRecord,
  WageResponse,
} from "@/lib/types/wages"

function toWageRecord(wage: WageResponse): WageRecord {
  return {
    id: wage.wage_id,
    projectId: wage.project_id,
    staffId: wage.staff_id,
    weekStart: wage.week_start,
    daysWorked: wage.days_worked,
    dailyRate: wage.daily_rate,
    overtime: wage.overtime,
    advance: wage.advance,
    deductions: wage.deductions,
    gross: wage.gross,
    net: wage.net,
    paid: wage.paid,
    paidAt: wage.paid_at,
    createdAt: wage.created_at,
  }
}

/** A project's wage records, latest week first. */
export async function listProjectWages(projectId: string) {
  const response = await axiosInstance.get<WageResponse[]>(
    `/people/wages/${encodeURIComponent(projectId)}`
  )
  return response.data.map(toWageRecord)
}

/** Adds or updates one worker's wage record for a Sunday-to-Friday week. */
export async function createWage(
  projectId: string,
  values: CreateWageFormValues
) {
  const payload: CreateWagePayload = {
    staff_id: values.staffId,
    project_id: projectId,
    week_start: values.weekStart,
    days_worked: values.daysWorked,
    daily_rate: values.dailyRate,
    overtime: values.overtime,
    advance: values.advance,
    deductions: values.deductions,
  }
  const response = await axiosInstance.post<WageResponse>(
    "/people/wages",
    payload
  )
  return toWageRecord(response.data)
}

/** Marks a wage record as paid, stamped with the current time. */
export async function markWagePaid(wageId: string) {
  const response = await axiosInstance.post<WageResponse>(
    `/people/wages/${encodeURIComponent(wageId)}/mark-paid`
  )
  return toWageRecord(response.data)
}

/** Deletes a wage record. */
export async function deleteWage(wageId: string) {
  await axiosInstance.delete(`/people/wages/${encodeURIComponent(wageId)}`)
}
