"use client"

import { useState } from "react"
import Image from "next/image"
import { Download, Trash2 } from "lucide-react"

import { ImageUpload } from "@/components/image-upload"
import { DeleteSiteReportPhotoDialog } from "@/components/site-reports/delete-site-report-photo-dialog"
import {
  SiteReportStatusBadge,
  SiteReportVisibilityBadge,
} from "@/components/site-reports/site-report-badges"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  useDownloadSiteReportPdf,
  useUploadSiteReportPhotos,
} from "@/hooks/use-site-reports"
import { useStaffNames } from "@/hooks/use-staff-names"
import { getErrorMessage } from "@/lib/api/errors"
import { formatDate } from "@/lib/format"
import { acceptedImageTypes, imageUploadHint } from "@/lib/schemas/files"
import type { SiteReport, SiteReportWorkforce } from "@/lib/types/site-reports"
import { useAuth } from "@/providers/auth-provider"

function formatWorkforce(workforce: SiteReportWorkforce | null) {
  if (!workforce) return null

  const total = workforce.total
  const breakdown =
    typeof workforce.breakdown === "string" ? workforce.breakdown : null
  if (total !== undefined && total !== "") {
    return `${total} workers${breakdown ? ` — ${breakdown}` : ""}`
  }
  if (breakdown) return breakdown

  const entries = Object.entries(workforce).map(
    ([key, value]) => `${key}: ${String(value)}`
  )
  return entries.length > 0 ? entries.join("; ") : null
}

type DetailSectionProps = {
  label: string
  value: string | null
}

function DetailSection({ label, value }: DetailSectionProps) {
  return (
    <div className="flex flex-col gap-1 border-t pt-3">
      <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm leading-relaxed whitespace-pre-wrap">
        {value?.trim() || "—"}
      </dd>
    </div>
  )
}

type SiteReportDetailsDialogProps = {
  report: SiteReport
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

/** Read-only report details, with its photos and PDF download. */
export function SiteReportDetailsDialog({
  report,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: SiteReportDetailsDialogProps) {
  const [files, setFiles] = useState<File[]>([])
  const [photoToDelete, setPhotoToDelete] = useState<string | null>(null)
  const staffNames = useStaffNames()
  const { hasPermission } = useAuth()
  const uploadPhotos = useUploadSiteReportPhotos()
  const downloadPdf = useDownloadSiteReportPdf()
  const canUploadPhotos = hasPermission("media:upload")
  const canDeletePhotos = hasPermission("media:delete")
  const canDownloadPdf = hasPermission("reports:pdf")

  function handleOpenChange(nextOpen: boolean) {
    if (uploadPhotos.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) {
      setFiles([])
      setPhotoToDelete(null)
      uploadPhotos.reset()
      downloadPdf.reset()
    }
  }

  function handleUpload() {
    if (files.length === 0) return
    uploadPhotos.mutate(
      { reportId: report.id, projectId: report.projectId, files },
      { onSuccess: () => setFiles([]) }
    )
  }

  const sections = [
    { label: "Weather", value: report.weather },
    { label: "Workforce", value: formatWorkforce(report.workforce) },
    { label: "Work completed", value: report.workCompleted },
    { label: "Work in progress", value: report.workInProgress },
    { label: "Materials", value: report.materials },
    { label: "Equipment", value: report.equipment },
    { label: "Quality", value: report.quality },
    { label: "Safety", value: report.safety },
    { label: "Welfare", value: report.welfare },
    { label: "Delays", value: report.delays },
    {
      label: "Consultant instructions",
      value: report.consultantInstructions,
    },
    { label: "Decisions required", value: report.decisionsRequired },
    { label: "Look ahead", value: report.lookAhead },
  ]

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-w-3xl gap-5 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Site report ·{" "}
            <time dateTime={report.reportDate}>
              {formatDate(report.reportDate)}
            </time>
          </DialogTitle>
          <DialogDescription>
            Prepared by {staffNames.get(report.preparedBy) ?? "—"}.
          </DialogDescription>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <SiteReportStatusBadge status={report.approvalStatus} />
            <SiteReportVisibilityBadge visibility={report.visibility} />
          </div>
        </DialogHeader>

        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          {sections.map((section) => (
            <DetailSection
              key={section.label}
              label={section.label}
              value={section.value}
            />
          ))}
        </dl>

        <section
          aria-labelledby="site-report-photos-heading"
          className="flex flex-col gap-3 border-t pt-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="site-report-photos-heading"
              className="font-heading text-base font-bold"
            >
              Photos
            </h3>
            <p className="text-xs text-muted-foreground">
              {report.photos.length}{" "}
              {report.photos.length === 1 ? "photo" : "photos"} attached
            </p>
          </div>

          {report.photos.length === 0 ? (
            <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              No photos attached yet.
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {report.photos.map((url, index) => (
                <li
                  key={url}
                  className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10"
                >
                  <Image
                    src={url}
                    alt={`Site report photo ${index + 1}`}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, 240px"
                    className="object-cover"
                  />
                  {canDeletePhotos && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon-sm"
                      aria-label={`Delete photo ${index + 1}`}
                      onClick={() => setPhotoToDelete(url)}
                      className="absolute top-1.5 right-1.5"
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {canUploadPhotos && (
            <>
              {uploadPhotos.isError && (
                <p
                  role="alert"
                  className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
                >
                  {getErrorMessage(
                    uploadPhotos.error,
                    "We couldn't upload the photos. Try again."
                  )}
                </p>
              )}

              <Field>
                <FieldLabel htmlFor="site-report-photo-upload">
                  Add photos
                </FieldLabel>
                <ImageUpload
                  id="site-report-photo-upload"
                  multiple
                  value={files}
                  onChange={setFiles}
                  maxFiles={10}
                  accept={acceptedImageTypes.join(",")}
                  hint={imageUploadHint}
                  disabled={uploadPhotos.isPending}
                />
              </Field>
              <Button
                type="button"
                variant="outline"
                onClick={handleUpload}
                disabled={files.length === 0 || uploadPhotos.isPending}
                className="h-10 rounded-full px-5 sm:self-end"
              >
                {uploadPhotos.isPending ? "Uploading…" : "Upload photos"}
              </Button>
            </>
          )}
        </section>

        <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              disabled={uploadPhotos.isPending}
              className="h-10 rounded-full px-5"
            >
              Close
            </Button>
          </DialogClose>
          {canDownloadPdf && (
            <Button
              type="button"
              onClick={() => downloadPdf.mutate(report)}
              disabled={downloadPdf.isPending}
              className="h-10 rounded-full px-5"
            >
              <Download aria-hidden="true" />
              {downloadPdf.isPending ? "Preparing PDF…" : "Download PDF"}
            </Button>
          )}
        </div>
      </DialogContent>

      <DeleteSiteReportPhotoDialog
        reportId={report.id}
        projectId={report.projectId}
        photoUrl={photoToDelete ?? ""}
        open={photoToDelete !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setPhotoToDelete(null)
        }}
      />
    </Dialog>
  )
}
