import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { saveBlob } from "@/lib/download"
import * as siteReportsApi from "@/lib/api/site-reports"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  SiteReport,
  SiteReportFormValues,
  SiteReportRef,
} from "@/lib/types/site-reports"

/** Prefix shared by every project's site reports query. */
export const allSiteReportsQueryKey = ["site-reports"] as const

export function siteReportsQueryKey(projectId: string) {
  return [...allSiteReportsQueryKey, projectId] as const
}

/** A project's site reports, newest first. */
export function useSiteReports(projectId: string | undefined) {
  return useQuery({
    queryKey: siteReportsQueryKey(projectId ?? ""),
    queryFn: () => {
      // `enabled` keeps this from running until a project is chosen.
      if (!projectId) throw new Error("Choose a project")
      return siteReportsApi.listSiteReports(projectId)
    },
    enabled: Boolean(projectId),
  })
}

interface CreateSiteReportOptions {
  projectId: string
  values: SiteReportFormValues
}

/** Files a new daily site report. */
export function useCreateSiteReport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ projectId, values }: CreateSiteReportOptions) =>
      siteReportsApi.createSiteReport(projectId, values),
    onSuccess: (report) => {
      notifySuccess(
        "Site report filed",
        `The report for ${report.reportDate} is saved as a draft.`
      )
      return queryClient.invalidateQueries({
        queryKey: siteReportsQueryKey(report.projectId),
      })
    },
    onError: (error) => notifyError("Couldn't file the site report", error),
  })
}

interface UpdateSiteReportOptions {
  report: SiteReport
  values: SiteReportFormValues
}

type UpdateSiteReportResult = {
  report: SiteReport
  removed: boolean
  removeError?: unknown
}

/**
 * Saves changes to a draft report. The API has no PATCH route, so the
 * corrected report is created first (carrying its photos over) and the old
 * draft is deleted afterwards. Only drafts are ever replaced.
 */
export function useUpdateSiteReport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ report, values }: UpdateSiteReportOptions) => {
      const updated = await siteReportsApi.createSiteReport(
        report.projectId,
        values,
        report.photos
      )

      try {
        await siteReportsApi.deleteSiteReport(report.id)
        return {
          report: updated,
          removed: true,
        } satisfies UpdateSiteReportResult
      } catch (removeError) {
        return {
          report: updated,
          removed: false,
          removeError,
        } satisfies UpdateSiteReportResult
      }
    },
    onSuccess: ({ report, removed, removeError }) => {
      if (removed) {
        notifySuccess(
          "Report updated",
          `The draft for ${report.reportDate} has been saved.`
        )
      } else {
        notifyError(
          "Report saved, but the old draft wasn't removed",
          removeError
        )
      }
      return queryClient.invalidateQueries({
        queryKey: siteReportsQueryKey(report.projectId),
      })
    },
    onError: (error) => notifyError("Couldn't update the report", error),
  })
}

/** Submits a draft report for approval. */
export function useSubmitSiteReport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (report: SiteReportRef) =>
      siteReportsApi.submitSiteReport(report.id),
    onSuccess: (_, report) => {
      notifySuccess(
        "Report submitted",
        `The report for ${report.reportDate} is waiting for approval.`
      )
      return queryClient.invalidateQueries({
        queryKey: siteReportsQueryKey(report.projectId),
      })
    },
    onError: (error) => notifyError("Couldn't submit the report", error),
  })
}

/** Approves a report and publishes it to the client. */
export function useApproveSiteReport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (report: SiteReportRef) =>
      siteReportsApi.approveSiteReport(report.id),
    onSuccess: (_, report) => {
      notifySuccess(
        "Report approved",
        `The report for ${report.reportDate} is now visible to the client.`
      )
      return queryClient.invalidateQueries({
        queryKey: siteReportsQueryKey(report.projectId),
      })
    },
    onError: (error) => notifyError("Couldn't approve the report", error),
  })
}

/** Deletes a report from its project. */
export function useDeleteSiteReport() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (report: SiteReportRef) =>
      siteReportsApi.deleteSiteReport(report.id),
    onSuccess: (_, report) => {
      notifySuccess(
        "Report deleted",
        `The report for ${report.reportDate} has been removed.`
      )
      return queryClient.invalidateQueries({
        queryKey: siteReportsQueryKey(report.projectId),
      })
    },
    onError: (error) => notifyError("Couldn't delete the report", error),
  })
}

interface SiteReportPhotosOptions {
  reportId: string
  projectId: string
  files: File[]
}

/** Appends photos to an existing report. */
export function useUploadSiteReportPhotos() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ reportId, files }: SiteReportPhotosOptions) =>
      siteReportsApi.uploadSiteReportPhotos(reportId, files),
    onSuccess: (_, { projectId, files }) => {
      notifySuccess(
        "Photos uploaded",
        `${files.length} ${files.length === 1 ? "photo is" : "photos are"} now attached to the report.`
      )
      return queryClient.invalidateQueries({
        queryKey: siteReportsQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't upload the photos", error),
  })
}

interface DeleteSiteReportPhotoOptions {
  reportId: string
  projectId: string
  url: string
}

/** Removes one photo from a report. */
export function useDeleteSiteReportPhoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ reportId, url }: DeleteSiteReportPhotoOptions) =>
      siteReportsApi.deleteSiteReportPhoto(reportId, url),
    onSuccess: (_, { projectId }) => {
      notifySuccess("Photo deleted", "It's no longer attached to the report.")
      return queryClient.invalidateQueries({
        queryKey: siteReportsQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't delete the photo", error),
  })
}

/** Downloads a report PDF and saves it to the user's machine. */
export function useDownloadSiteReportPdf() {
  return useMutation({
    mutationFn: async (report: SiteReportRef) => {
      const blob = await siteReportsApi.fetchSiteReportPdf(report.id)
      saveBlob(blob, `site-report-${report.projectId}-${report.reportDate}.pdf`)
      return report
    },
    onSuccess: (report) => {
      notifySuccess(
        "Report downloaded",
        `The PDF for ${report.reportDate} has been saved.`
      )
    },
    onError: (error) => notifyError("Couldn't download the report", error),
  })
}
