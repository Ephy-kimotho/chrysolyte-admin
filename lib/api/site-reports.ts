import { axiosInstance } from "@/lib/axios"
import { deleteMedia, listMedia, uploadMediaBulk } from "@/lib/api/media"
import type {
  CreateSiteReportPayload,
  SiteReport,
  SiteReportFormValues,
  SiteReportResponse,
  SiteReportWorkforce,
} from "@/lib/types/site-reports"

function reportsPath(projectId: string) {
  return `/projects/projects/${encodeURIComponent(projectId)}/reports`
}

function reportPath(reportId: string) {
  return `/projects/reports/${encodeURIComponent(reportId)}`
}

function toSiteReport(report: SiteReportResponse): SiteReport {
  return {
    id: report.report_id,
    projectId: report.project_id,
    reportDate: report.report_date,
    preparedBy: report.prepared_by,
    weather: report.weather,
    workforce: report.workforce,
    workCompleted: report.work_completed,
    workInProgress: report.work_in_progress,
    materials: report.materials,
    equipment: report.equipment,
    quality: report.quality,
    safety: report.safety,
    welfare: report.welfare,
    delays: report.delays,
    consultantInstructions: report.consultant_instructions,
    decisionsRequired: report.decisions_required,
    lookAhead: report.look_ahead,
    photos: report.photos ?? [],
    visibility: report.visibility,
    approvalStatus: report.approval_status,
    submittedAt: report.submitted_at,
    reviewedBy: report.reviewed_by,
    reviewedAt: report.reviewed_at,
    approvedBy: report.approved_by,
    approvedAt: report.approved_at,
    createdAt: report.created_at,
  }
}

/** A text field, sent as null rather than an empty string when left blank. */
function nullableText(value: string) {
  const trimmed = value.trim()
  return trimmed === "" ? null : trimmed
}

function toWorkforce(
  total: string,
  breakdown: string
): SiteReportWorkforce | null {
  const notes = breakdown.trim()
  if (total === "" && notes === "") return null

  return {
    ...(total !== "" && { total: Number(total) }),
    ...(notes !== "" && { breakdown: notes }),
  }
}

function toPayload(
  values: SiteReportFormValues,
  photos?: string[]
): CreateSiteReportPayload {
  return {
    report_date: values.reportDate,
    weather: nullableText(values.weather),
    workforce: toWorkforce(values.workforceTotal, values.workforceBreakdown),
    work_completed: nullableText(values.workCompleted),
    work_in_progress: nullableText(values.workInProgress),
    materials: nullableText(values.materials),
    equipment: nullableText(values.equipment),
    quality: nullableText(values.quality),
    safety: nullableText(values.safety),
    welfare: nullableText(values.welfare),
    delays: nullableText(values.delays),
    consultant_instructions: nullableText(values.consultantInstructions),
    decisions_required: nullableText(values.decisionsRequired),
    look_ahead: nullableText(values.lookAhead),
    ...(photos && { photos }),
    visibility: values.visibility,
  }
}

/**
 * A project's site reports, newest first. The API filters by the signed-in
 * user's visibility levels; `status` and `visibility` query parameters aren't
 * supported, so the register filters its results on the client.
 */
export async function listSiteReports(projectId: string) {
  const response = await axiosInstance.get<SiteReportResponse[]>(
    reportsPath(projectId)
  )
  return response.data
    .map(toSiteReport)
    .sort((a, b) => b.reportDate.localeCompare(a.reportDate))
}

/**
 * Files a new daily site report. Photos are uploaded after it exists, except
 * when a draft is replaced and its existing photo URLs are carried over.
 */
export async function createSiteReport(
  projectId: string,
  values: SiteReportFormValues,
  photos?: string[]
) {
  const response = await axiosInstance.post<SiteReportResponse>(
    reportsPath(projectId),
    toPayload(values, photos)
  )
  return toSiteReport(response.data)
}

/** Saves changes to an existing draft report in place. */
export async function updateSiteReport(
  reportId: string,
  values: SiteReportFormValues
) {
  const response = await axiosInstance.patch<SiteReportResponse>(
    reportPath(reportId),
    toPayload(values)
  )
  return toSiteReport(response.data)
}

/** Moves a draft report into the approval workflow. */
export async function submitSiteReport(reportId: string) {
  const response = await axiosInstance.post<SiteReportResponse>(
    `${reportPath(reportId)}/submit`
  )
  return toSiteReport(response.data)
}

/** Approves a report and makes it visible to the client. */
export async function approveSiteReport(reportId: string) {
  const response = await axiosInstance.post<SiteReportResponse>(
    `${reportPath(reportId)}/approve`
  )
  return toSiteReport(response.data)
}

export async function deleteSiteReport(reportId: string) {
  await axiosInstance.delete(reportPath(reportId))
}

/** Appends one or more photos to a report through the media library. */
export async function uploadSiteReportPhotos(reportId: string, files: File[]) {
  return uploadMediaBulk({
    files,
    tag: "site_report.photo",
    entityType: "site_report",
    entityId: reportId,
  })
}

/** Detaches one photo and deletes the media asset behind it. */
export async function deleteSiteReportPhoto(reportId: string, url: string) {
  const assets = await listMedia({
    tag: "site_report.photo",
    entityType: "site_report",
    entityId: reportId,
  })
  const matches = assets.filter((asset) => asset.url === url)
  if (matches.length === 0) {
    throw new Error("This photo is no longer in the media library")
  }
  await Promise.all(matches.map((asset) => deleteMedia(asset.assetId)))
}

/** Downloads a report as a PDF blob. */
export async function fetchSiteReportPdf(reportId: string) {
  const response = await axiosInstance.get<Blob>(
    `${reportPath(reportId)}/pdf`,
    { responseType: "blob" }
  )
  return response.data
}
