"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import { useForm, type DefaultValues } from "react-hook-form"

import { SiteReportFormFields } from "@/components/site-reports/site-report-form-fields"
import { tableCardActionClassName } from "@/components/table-card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useCreateSiteReport } from "@/hooks/use-site-reports"
import { getErrorMessage } from "@/lib/api/errors"
import { siteReportSchema } from "@/lib/schemas/site-reports"
import type { SiteReportFormValues } from "@/lib/types/site-reports"

function getDefaultValues(): DefaultValues<SiteReportFormValues> {
  return {
    reportDate: format(new Date(), "yyyy-MM-dd"),
    weather: "",
    workforceTotal: "",
    workforceBreakdown: "",
    workCompleted: "",
    workInProgress: "",
    materials: "",
    equipment: "",
    quality: "",
    safety: "",
    welfare: "",
    delays: "",
    consultantInstructions: "",
    decisionsRequired: "",
    lookAhead: "",
    visibility: "Internal",
  }
}

type AddSiteReportDialogProps = {
  projectId: string
}

/** Files a new daily site report. Photos can be added once it exists. */
export function AddSiteReportDialog({ projectId }: AddSiteReportDialogProps) {
  const [open, setOpen] = useState(false)
  const createReport = useCreateSiteReport()
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SiteReportFormValues>({
    resolver: zodResolver(siteReportSchema),
    defaultValues: getDefaultValues(),
  })

  // Every opening starts with a fresh form and no leftover error.
  function handleOpenChange(nextOpen: boolean) {
    if (createReport.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createReport.reset()
    }
  }

  function onSubmit(values: SiteReportFormValues) {
    createReport.mutate(
      { projectId, values },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Report
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-3xl gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            File a site report
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Record the day&apos;s progress, workforce and site matters. You can
            attach photos after saving.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createReport.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createReport.error,
                "We couldn't file the report. Try again."
              )}
            </p>
          )}

          <SiteReportFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-site-report"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createReport.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createReport.isPending}
              className="h-10 rounded-full px-5"
            >
              {createReport.isPending ? "Saving…" : "File report"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
