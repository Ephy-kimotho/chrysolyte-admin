import type { z } from "zod"

import type { siteReportSchema } from "@/lib/schemas/site-reports"

/** The visibility levels a site report can be filed under. */
export const siteReportVisibilities = [
  "Internal",
  "ManagementOnly",
  "Consultant",
  "ApprovedForClient",
  "ClientVisible",
] as const

export type SiteReportVisibility = (typeof siteReportVisibilities)[number]

/** Readable names for the API's visibility values. */
export const siteReportVisibilityLabels: Record<SiteReportVisibility, string> =
  {
    Internal: "Internal",
    ManagementOnly: "Management only",
    Consultant: "Consultant",
    ApprovedForClient: "Approved for client",
    ClientVisible: "Client visible",
  }

/** The approval states a site report moves through. */
export const siteReportStatuses = [
  "Draft",
  "Submitted",
  "Reviewed",
  "ApprovedForClient",
] as const

export type SiteReportStatus = (typeof siteReportStatuses)[number]

/** Readable names for the API's approval status values. */
export const siteReportStatusLabels: Record<SiteReportStatus, string> = {
  Draft: "Draft",
  Submitted: "Submitted",
  Reviewed: "Reviewed",
  ApprovedForClient: "Approved for client",
}

/**
 * The report's workforce snapshot. The API stores an arbitrary JSON object;
 * the app writes `total` and an optional `breakdown`.
 */
export type SiteReportWorkforce = {
  total?: number | string
  breakdown?: string
  [key: string]: unknown
}

export type SiteReport = {
  id: string
  projectId: string
  /** ISO date (yyyy-MM-dd). */
  reportDate: string
  /** Staff ID; look the name up with `useStaffNames`. */
  preparedBy: string
  weather: string | null
  workforce: SiteReportWorkforce | null
  workCompleted: string | null
  workInProgress: string | null
  materials: string | null
  equipment: string | null
  quality: string | null
  safety: string | null
  welfare: string | null
  delays: string | null
  consultantInstructions: string | null
  decisionsRequired: string | null
  lookAhead: string | null
  photos: string[]
  /** One of `siteReportVisibilities`, unless the API sends one the app doesn't know. */
  visibility: string
  /** One of `siteReportStatuses`, unless the API sends one the app doesn't know. */
  approvalStatus: string
  submittedAt: string | null
  reviewedBy: string | null
  reviewedAt: string | null
  approvedBy: string | null
  approvedAt: string | null
  createdAt: string
}

/** A site report as the API returns it. */
export type SiteReportResponse = {
  report_id: string
  project_id: string
  /** ISO date (yyyy-MM-dd). */
  report_date: string
  prepared_by: string
  weather: string | null
  workforce: SiteReportWorkforce | null
  work_completed: string | null
  work_in_progress: string | null
  materials: string | null
  equipment: string | null
  quality: string | null
  safety: string | null
  welfare: string | null
  delays: string | null
  consultant_instructions: string | null
  decisions_required: string | null
  look_ahead: string | null
  photos: string[] | null
  visibility: string
  approval_status: string
  submitted_at: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  approved_by: string | null
  approved_at: string | null
  created_at: string
}

/** Request body for `POST /projects/projects/{project_id}/reports`. */
export type CreateSiteReportPayload = {
  /** ISO date (yyyy-MM-dd). */
  report_date: string
  weather: string | null
  workforce: SiteReportWorkforce | null
  work_completed: string | null
  work_in_progress: string | null
  materials: string | null
  equipment: string | null
  quality: string | null
  safety: string | null
  welfare: string | null
  delays: string | null
  consultant_instructions: string | null
  decisions_required: string | null
  look_ahead: string | null
  /** Existing photo URLs, carried over when a draft is replaced. */
  photos?: string[]
  visibility: SiteReportVisibility
}

/** What the create report form holds. */
export type SiteReportFormValues = z.infer<typeof siteReportSchema>

/** The report fields the workflow mutations need for cache invalidation. */
export type SiteReportRef = Pick<SiteReport, "id" | "projectId" | "reportDate">

/** Response from the photo upload/delete endpoints. */
export type SiteReportPhotosResponse = {
  report_id: string
  added?: string[]
  photos: string[] | null
}
