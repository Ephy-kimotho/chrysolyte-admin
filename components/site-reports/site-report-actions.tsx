"use client"

import { useRef, useState } from "react"
import {
  CircleCheck,
  Download,
  EllipsisVertical,
  Eye,
  Pencil,
  Send,
  Trash2,
} from "lucide-react"

import { SiteReportDetailsDialog } from "@/components/site-reports/site-report-details-dialog"
import { EditSiteReportDialog } from "@/components/site-reports/edit-site-report-dialog"
import {
  ApproveSiteReportDialog,
  DeleteSiteReportDialog,
  SubmitSiteReportDialog,
} from "@/components/site-reports/site-report-confirm-dialogs"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDownloadSiteReportPdf } from "@/hooks/use-site-reports"
import type { SiteReport } from "@/lib/types/site-reports"
import { useAuth } from "@/providers/auth-provider"

type OpenDialog = "details" | "edit" | "submit" | "approve" | "delete" | null

/** The ⋮ menu for a site report, with the dialogs its items open. */
export function SiteReportActions({ report }: { report: SiteReport }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { hasPermission } = useAuth()
  const downloadPdf = useDownloadSiteReportPdf()
  const isDraft = report.approvalStatus === "Draft"
  const canEdit =
    isDraft &&
    hasPermission("reports:create") &&
    hasPermission("reports:delete")
  const canSubmit = isDraft && hasPermission("reports:submit")
  const canApprove =
    hasPermission("reports:approve") &&
    (report.approvalStatus === "Submitted" ||
      report.approvalStatus === "Reviewed")
  const canDelete = hasPermission("reports:delete")
  const canDownload = hasPermission("reports:pdf")

  // The dialogs open from a menu that's gone by the time they close, so
  // send focus back to the ⋮ button instead.
  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  return (
    <>
      {/* Non-modal, so the menu closing doesn't fight the dialog for focus. */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-lg"
            aria-label="Site report actions"
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 p-1.5">
          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("details")}
          >
            <Eye aria-hidden="true" />
            Details &amp; photos
          </DropdownMenuItem>
          {canDownload && (
            <DropdownMenuItem
              className="h-9 px-2"
              disabled={downloadPdf.isPending}
              onSelect={() => downloadPdf.mutate(report)}
            >
              <Download aria-hidden="true" />
              Download PDF
            </DropdownMenuItem>
          )}
          {canEdit && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("edit")}
            >
              <Pencil aria-hidden="true" />
              Edit draft
            </DropdownMenuItem>
          )}
          {canSubmit && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("submit")}
            >
              <Send aria-hidden="true" />
              Submit for approval
            </DropdownMenuItem>
          )}
          {canApprove && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("approve")}
            >
              <CircleCheck aria-hidden="true" />
              Approve report
            </DropdownMenuItem>
          )}
          {canDelete && (
            <DropdownMenuItem
              variant="destructive"
              className="h-9 px-2"
              onSelect={() => setOpenDialog("delete")}
            >
              <Trash2 aria-hidden="true" />
              Delete report
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <SiteReportDetailsDialog
        report={report}
        open={openDialog === "details"}
        onOpenChange={(open) => setOpenDialog(open ? "details" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      {openDialog === "edit" && (
        <EditSiteReportDialog
          report={report}
          open
          onOpenChange={(open) => setOpenDialog(open ? "edit" : null)}
          onCloseAutoFocus={focusTrigger}
        />
      )}
      <SubmitSiteReportDialog
        report={report}
        open={openDialog === "submit"}
        onOpenChange={(open) => setOpenDialog(open ? "submit" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ApproveSiteReportDialog
        report={report}
        open={openDialog === "approve"}
        onOpenChange={(open) => setOpenDialog(open ? "approve" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <DeleteSiteReportDialog
        report={report}
        open={openDialog === "delete"}
        onOpenChange={(open) => setOpenDialog(open ? "delete" : null)}
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
