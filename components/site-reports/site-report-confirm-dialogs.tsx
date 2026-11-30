"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  useApproveSiteReport,
  useDeleteSiteReport,
  useSubmitSiteReport,
} from "@/hooks/use-site-reports"
import { getErrorMessage } from "@/lib/api/errors"
import type { SiteReportRef } from "@/lib/types/site-reports"

type SiteReportDialogProps = {
  report: SiteReportRef
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function SubmitSiteReportDialog({
  report,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: SiteReportDialogProps) {
  const submitReport = useSubmitSiteReport()

  function handleOpenChange(nextOpen: boolean) {
    if (submitReport.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) submitReport.reset()
  }

  function handleSubmit(event: React.MouseEvent) {
    // Stay open until the request finishes, so a failure can be shown here.
    event.preventDefault()
    submitReport.mutate(report, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="rounded-2xl"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold text-heading">
            Submit this report?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            It moves out of draft and waits for approval. Check the details
            before you send it.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {submitReport.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              submitReport.error,
              "We couldn't submit this report. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={submitReport.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={submitReport.isPending}
            onClick={handleSubmit}
            className="h-10 rounded-full px-5"
          >
            {submitReport.isPending ? "Submitting…" : "Submit report"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function ApproveSiteReportDialog({
  report,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: SiteReportDialogProps) {
  const approveReport = useApproveSiteReport()

  function handleOpenChange(nextOpen: boolean) {
    if (approveReport.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) approveReport.reset()
  }

  function handleApprove(event: React.MouseEvent) {
    event.preventDefault()
    approveReport.mutate(report, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="rounded-2xl"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold text-heading">
            Approve this report?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            Approval publishes the report to the client. Only approve it once
            the details are final.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {approveReport.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              approveReport.error,
              "We couldn't approve this report. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={approveReport.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={approveReport.isPending}
            onClick={handleApprove}
            className="h-10 rounded-full px-5"
          >
            {approveReport.isPending ? "Approving…" : "Approve report"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function DeleteSiteReportDialog({
  report,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: SiteReportDialogProps) {
  const deleteReport = useDeleteSiteReport()

  function handleOpenChange(nextOpen: boolean) {
    if (deleteReport.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deleteReport.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    event.preventDefault()
    deleteReport.mutate(report, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="rounded-2xl"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold text-heading">
            Delete this report?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            It will be removed from the project&apos;s site reports. You
            can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteReport.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deleteReport.error,
              "We couldn't delete this report. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deleteReport.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteReport.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deleteReport.isPending ? "Deleting…" : "Delete report"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
