"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, type DefaultValues } from "react-hook-form"

import { SiteReportFormFields } from "@/components/site-reports/site-report-form-fields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateSiteReport } from "@/hooks/use-site-reports"
import { getErrorMessage } from "@/lib/api/errors"
import { siteReportSchema } from "@/lib/schemas/site-reports"
import {
  siteReportVisibilities,
  type SiteReport,
  type SiteReportFormValues,
  type SiteReportVisibility,
} from "@/lib/types/site-reports"

function toVisibility(value: string): SiteReportVisibility {
  return siteReportVisibilities.includes(value as SiteReportVisibility)
    ? (value as SiteReportVisibility)
    : "Internal"
}

function toDefaultValues(
  report: SiteReport
): DefaultValues<SiteReportFormValues> {
  const total = report.workforce?.total
  const breakdown = report.workforce?.breakdown

  return {
    reportDate: report.reportDate,
    weather: report.weather ?? "",
    workforceTotal: total === undefined || total === null ? "" : String(total),
    workforceBreakdown: typeof breakdown === "string" ? breakdown : "",
    workCompleted: report.workCompleted ?? "",
    workInProgress: report.workInProgress ?? "",
    materials: report.materials ?? "",
    equipment: report.equipment ?? "",
    quality: report.quality ?? "",
    safety: report.safety ?? "",
    welfare: report.welfare ?? "",
    delays: report.delays ?? "",
    consultantInstructions: report.consultantInstructions ?? "",
    decisionsRequired: report.decisionsRequired ?? "",
    lookAhead: report.lookAhead ?? "",
    visibility: toVisibility(report.visibility),
  }
}

type EditSiteReportDialogProps = {
  report: SiteReport
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

/**
 * Edits a draft. The API has no update route, so saving files a corrected
 * copy and removes the original draft, keeping the photos attached to it.
 */
export function EditSiteReportDialog({
  report,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: EditSiteReportDialogProps) {
  const updateReport = useUpdateSiteReport()
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SiteReportFormValues>({
    resolver: zodResolver(siteReportSchema),
    defaultValues: toDefaultValues(report),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (updateReport.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateReport.reset()
  }

  function onSubmit(values: SiteReportFormValues) {
    updateReport.mutate(
      { report, values },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-w-3xl gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Edit the site report
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Saving replaces this draft with the corrected copy. Photos already
            attached are kept.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {updateReport.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                updateReport.error,
                "We couldn't update the report. Try again."
              )}
            </p>
          )}

          <SiteReportFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="edit-site-report"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={updateReport.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={updateReport.isPending}
              className="h-10 rounded-full px-5"
            >
              {updateReport.isPending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
