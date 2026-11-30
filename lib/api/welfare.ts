import { axiosInstance } from "@/lib/axios"
import type {
  CreateWelfareConsumptionFormValues,
  CreateWelfareConsumptionPayload,
  CreateWelfareIssuanceFormValues,
  CreateWelfareIssuancePayload,
  ReturnWelfareIssuanceFormValues,
  ReturnWelfareIssuancePayload,
  WelfareConsumption,
  WelfareConsumptionFilters,
  WelfareConsumptionResponse,
  WelfareIssuance,
  WelfareIssuanceFilters,
  WelfareIssuanceResponse,
} from "@/lib/types/people"

const issuancesPath = "/people/welfare/issuances"
const consumptionPath = "/people/welfare/consumption"

function toWelfareIssuance(issuance: WelfareIssuanceResponse): WelfareIssuance {
  return {
    id: issuance.issuance_id,
    staffId: issuance.staff_id,
    projectId: issuance.project_id,
    category: issuance.category,
    item: issuance.item,
    quantityIssued: issuance.qty_issued,
    issuedDate: issuance.issued_date,
    issuedBy: issuance.issued_by,
    returnedDate: issuance.returned_date,
    condition: issuance.condition,
    notes: issuance.notes,
    createdAt: issuance.created_at,
  }
}

/** Issues of welfare items, newest first. */
export async function listWelfareIssuances(
  filters: WelfareIssuanceFilters = {}
) {
  const response = await axiosInstance.get<WelfareIssuanceResponse[]>(
    issuancesPath,
    {
      params: {
        staff_id: filters.staffId,
        project_id: filters.projectId,
        outstanding_only: filters.outstandingOnly,
      },
    }
  )
  return response.data.map(toWelfareIssuance)
}

/** Issues a welfare item to a staff member. */
export async function createWelfareIssuance(
  values: CreateWelfareIssuanceFormValues
) {
  const payload: CreateWelfareIssuancePayload = {
    staff_id: values.staffId,
    project_id: values.projectId,
    category: values.category,
    item: values.item,
    qty_issued: values.qtyIssued,
    issued_date: values.issuedDate,
    ...(values.condition && { condition: values.condition }),
    ...(values.notes && { notes: values.notes }),
  }
  const response = await axiosInstance.post<WelfareIssuanceResponse>(
    issuancesPath,
    payload
  )
  return toWelfareIssuance(response.data)
}

/** Records that an issued item has come back. */
export async function returnWelfareIssuance(
  issuanceId: string,
  values: ReturnWelfareIssuanceFormValues
) {
  const payload: ReturnWelfareIssuancePayload = {
    returned_date: values.returnedDate,
    ...(values.condition && { condition: values.condition }),
  }
  const response = await axiosInstance.post<WelfareIssuanceResponse>(
    `${issuancesPath}/${encodeURIComponent(issuanceId)}/return`,
    payload
  )
  return toWelfareIssuance(response.data)
}

/** Deletes an issuance. */
export async function deleteWelfareIssuance(issuanceId: string) {
  await axiosInstance.delete(
    `${issuancesPath}/${encodeURIComponent(issuanceId)}`
  )
}

function toWelfareConsumption(
  consumption: WelfareConsumptionResponse
): WelfareConsumption {
  return {
    id: consumption.consumption_id,
    projectId: consumption.project_id,
    logDate: consumption.log_date,
    item: consumption.item,
    category: consumption.category,
    workerCount: consumption.worker_count,
    quantityConsumed: consumption.qty_consumed,
    recordedBy: consumption.recorded_by,
    createdAt: consumption.created_at,
  }
}

/** Welfare consumption entries, newest day first. */
export async function listWelfareConsumption(
  filters: WelfareConsumptionFilters = {}
) {
  const response = await axiosInstance.get<WelfareConsumptionResponse[]>(
    consumptionPath,
    {
      params: {
        project_id: filters.projectId,
        log_date: filters.logDate,
      },
    }
  )
  return response.data.map(toWelfareConsumption)
}

/** Logs what a project's workers consumed on a day. */
export async function createWelfareConsumption(
  values: CreateWelfareConsumptionFormValues
) {
  const payload: CreateWelfareConsumptionPayload = {
    project_id: values.projectId,
    log_date: values.logDate,
    item: values.item,
    category: values.category,
    worker_count: values.workerCount,
    qty_consumed: values.qtyConsumed,
  }
  const response = await axiosInstance.post<WelfareConsumptionResponse>(
    consumptionPath,
    payload
  )
  return toWelfareConsumption(response.data)
}

/** Deletes a consumption entry. */
export async function deleteWelfareConsumption(consumptionId: string) {
  await axiosInstance.delete(
    `${consumptionPath}/${encodeURIComponent(consumptionId)}`
  )
}
