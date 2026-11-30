import type { z } from "zod"

import type {
  approveLeaveSchema,
  createKpiSchema,
  createLeaveSchema,
  createWelfareConsumptionSchema,
  createWelfareIssuanceSchema,
  returnWelfareIssuanceSchema,
} from "@/lib/schemas/people"

// ── Attendance ────────────────────────────────────────────────────

export const attendanceStatuses = [
  "Present",
  "Absent",
  "HalfDay",
  "Leave",
  "Sick",
] as const

export type AttendanceStatus = (typeof attendanceStatuses)[number]

export const attendanceStatusLabels: Record<AttendanceStatus, string> = {
  Present: "Present",
  Absent: "Absent",
  HalfDay: "Half day",
  Leave: "Leave",
  Sick: "Sick",
}

/** An attendance record as `GET /people/attendance/{project_id}/{date}` returns it. */
export type AttendanceResponse = {
  attendance_id: string
  staff_id: string
  project_id: string
  /** ISO date (yyyy-MM-dd). */
  date: string
  status: string
  created_at: string
}

export type AttendanceRecord = {
  id: string
  staffId: string
  projectId: string
  /** ISO date (yyyy-MM-dd). */
  date: string
  status: string
  createdAt: string
}

/** Body of `POST /people/attendance`. */
export type RecordAttendancePayload = {
  staff_id: string
  project_id: string
  /** ISO date (yyyy-MM-dd). Saturdays are rejected. */
  date: string
  status: AttendanceStatus
}

// ── KPI ───────────────────────────────────────────────────────────

/** A KPI review as `GET /people/staff/{staff_id}/kpi` returns it. */
export type KpiScoreResponse = {
  kpi_id: string
  staff_id: string
  /** YYYY-MM. */
  period: string
  attendance_score: number
  productivity: number
  quality: number
  timeliness: number
  reliability: number
  safety_compliance: number
  teamwork: number
  initiative: number
  client_conduct: number
  /** The average of the nine scores. */
  composite_score: number
  notes: string | null
  recorded_by: string | null
  created_at: string
}

export type KpiScore = {
  id: string
  staffId: string
  /** YYYY-MM. */
  period: string
  attendanceScore: number
  productivity: number
  quality: number
  timeliness: number
  reliability: number
  safetyCompliance: number
  teamwork: number
  initiative: number
  clientConduct: number
  /** The average of the nine scores. */
  compositeScore: number
  notes: string | null
  recordedBy: string | null
  createdAt: string
}

export type CreateKpiFormInput = z.input<typeof createKpiSchema>

export type CreateKpiFormValues = z.output<typeof createKpiSchema>

/** Body of `POST /people/kpi`. Saving the same staff and period updates it. */
export type CreateKpiPayload = {
  staff_id: string
  /** YYYY-MM. */
  period: string
  attendance_score: number
  productivity: number
  quality: number
  timeliness: number
  reliability: number
  safety_compliance: number
  teamwork: number
  initiative: number
  client_conduct: number
  notes: string
}

// ── Leave ─────────────────────────────────────────────────────────

export const leaveTypes = ["Annual", "Sick", "Maternity", "Emergency"] as const

export type LeaveType = (typeof leaveTypes)[number]

/** A leave request as `POST /people/leave` returns it. */
export type LeaveResponse = {
  leave_id: string
  staff_id: string
  type: string
  /** ISO date (yyyy-MM-dd). */
  from_date: string
  /** ISO date (yyyy-MM-dd). */
  to_date: string
  reason: string | null
  approved_by: string | null
  status: string
  created_at: string
}

export type LeaveRequest = {
  id: string
  staffId: string
  type: string
  /** ISO date (yyyy-MM-dd). */
  fromDate: string
  /** ISO date (yyyy-MM-dd). */
  toDate: string
  reason: string | null
  approvedBy: string | null
  status: string
  createdAt: string
}

export type CreateLeaveFormInput = z.input<typeof createLeaveSchema>

export type CreateLeaveFormValues = z.output<typeof createLeaveSchema>

/** Body of `POST /people/leave`. */
export type CreateLeavePayload = {
  staff_id: string
  type: LeaveType
  /** ISO date (yyyy-MM-dd). */
  from_date: string
  /** ISO date (yyyy-MM-dd). */
  to_date: string
  /** "" when none is given. */
  reason: string
}

export type ApproveLeaveFormInput = z.input<typeof approveLeaveSchema>

export type ApproveLeaveFormValues = z.output<typeof approveLeaveSchema>

// ── Welfare ───────────────────────────────────────────────────────

export const welfareIssuanceCategories = [
  "Bedding",
  "Food",
  "Toiletry",
] as const

export type WelfareIssuanceCategory = (typeof welfareIssuanceCategories)[number]

export const welfareConsumptionCategories = ["Food", "Toiletry"] as const

export type WelfareConsumptionCategory =
  (typeof welfareConsumptionCategories)[number]

/** An issuance as `GET /people/welfare/issuances` returns it. */
export type WelfareIssuanceResponse = {
  issuance_id: string
  staff_id: string
  project_id: string
  category: string
  item: string
  qty_issued: number
  /** ISO date (yyyy-MM-dd). */
  issued_date: string
  issued_by: string
  /** ISO date (yyyy-MM-dd), or null while it's still out. */
  returned_date: string | null
  condition: string | null
  notes: string | null
  created_at: string
}

export type WelfareIssuance = {
  id: string
  staffId: string
  projectId: string
  category: string
  item: string
  quantityIssued: number
  /** ISO date (yyyy-MM-dd). */
  issuedDate: string
  issuedBy: string
  /** ISO date (yyyy-MM-dd), or null while it's still out. */
  returnedDate: string | null
  condition: string | null
  notes: string | null
  createdAt: string
}

export type WelfareIssuanceFilters = {
  staffId?: string
  projectId?: string
  outstandingOnly?: boolean
}

export type CreateWelfareIssuanceFormInput = z.input<
  typeof createWelfareIssuanceSchema
>

export type CreateWelfareIssuanceFormValues = z.output<
  typeof createWelfareIssuanceSchema
>

/** Body of `POST /people/welfare/issuances`. */
export type CreateWelfareIssuancePayload = {
  staff_id: string
  project_id: string
  category: WelfareIssuanceCategory
  item: string
  qty_issued: number
  /** ISO date (yyyy-MM-dd). */
  issued_date: string
  /** Null clears the field on an update. */
  condition?: string | null
  /** Null clears the field on an update. */
  notes?: string | null
}

export type ReturnWelfareIssuanceFormInput = z.input<
  typeof returnWelfareIssuanceSchema
>

export type ReturnWelfareIssuanceFormValues = z.output<
  typeof returnWelfareIssuanceSchema
>

/** Body of `POST /people/welfare/issuances/{issuance_id}/return`. */
export type ReturnWelfareIssuancePayload = {
  /** ISO date (yyyy-MM-dd). */
  returned_date: string
  /** Null clears the field on an update. */
  condition?: string | null
}

/** A consumption entry as `GET /people/welfare/consumption` returns it. */
export type WelfareConsumptionResponse = {
  consumption_id: string
  project_id: string
  /** ISO date (yyyy-MM-dd). */
  log_date: string
  item: string
  category: string
  worker_count: number
  qty_consumed: number
  recorded_by: string | null
  created_at: string
}

export type WelfareConsumption = {
  id: string
  projectId: string
  /** ISO date (yyyy-MM-dd). */
  logDate: string
  item: string
  category: string
  workerCount: number
  quantityConsumed: number
  recordedBy: string | null
  createdAt: string
}

export type WelfareConsumptionFilters = {
  projectId?: string
  /** ISO date (yyyy-MM-dd). */
  logDate?: string
}

export type CreateWelfareConsumptionFormInput = z.input<
  typeof createWelfareConsumptionSchema
>

export type CreateWelfareConsumptionFormValues = z.output<
  typeof createWelfareConsumptionSchema
>

/** Body of `POST /people/welfare/consumption`. */
export type CreateWelfareConsumptionPayload = {
  project_id: string
  /** ISO date (yyyy-MM-dd). */
  log_date: string
  item: string
  category: WelfareConsumptionCategory
  worker_count: number
  qty_consumed: number
}
