"use client"

import { useRef, useState } from "react"
import {
  Check,
  EllipsisVertical,
  Eye,
  Pencil,
  Send,
  Trash2,
  X,
} from "lucide-react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { DeleteRequestDialog } from "@/components/procurement/delete-request-dialog"
import { RequestDetailDialog } from "@/components/procurement/request-detail-dialog"
import { UpdateRequestDialog } from "@/components/procurement/update-request-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  useApproveProcurementRequest,
  useRejectProcurementRequest,
  useSubmitProcurementRequest,
} from "@/hooks/use-procurement"
import type { ProcurementRequest } from "@/lib/types/procurement"

type OpenDialog = "detail" | "edit" | "delete" | null

/** The ⋮ menu for a request, with its workflow actions and dialogs. */
export function RequestActions({ request }: { request: ProcurementRequest }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null)
  const [reason, setReason] = useState("")
  const triggerRef = useRef<HTMLButtonElement>(null)
  const submitRequest = useSubmitProcurementRequest()
  const approveRequest = useApproveProcurementRequest()
  const rejectRequest = useRejectProcurementRequest()

  const isDeciding =
    submitRequest.isPending ||
    approveRequest.isPending ||
    rejectRequest.isPending

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-lg"
            aria-label={`Actions for request ${request.item}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 p-1.5">
          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("detail")}
          >
            <Eye aria-hidden="true" />
            View details &amp; quotes
          </DropdownMenuItem>

          {request.status === "Draft" && (
            <DropdownMenuItem
              className="h-9 px-2"
              disabled={isDeciding}
              onSelect={() => submitRequest.mutate({ request })}
            >
              <Send aria-hidden="true" />
              Submit for approval
            </DropdownMenuItem>
          )}

          {request.status === "PendingApproval" && (
            <>
              <DropdownMenuItem
                className="h-9 px-2"
                disabled={isDeciding}
                onSelect={() => {
                  setReason("")
                  setDecision("approve")
                }}
              >
                <Check aria-hidden="true" />
                Approve request
              </DropdownMenuItem>
              <DropdownMenuItem
                className="h-9 px-2"
                disabled={isDeciding}
                onSelect={() => {
                  setReason("")
                  setDecision("reject")
                }}
              >
                <X aria-hidden="true" />
                Reject request
              </DropdownMenuItem>
            </>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("edit")}
          >
            <Pencil aria-hidden="true" />
            Edit request
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete request
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <RequestDetailDialog
        request={request}
        open={openDialog === "detail"}
        onOpenChange={(open) => setOpenDialog(open ? "detail" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <UpdateRequestDialog
        request={request}
        open={openDialog === "edit"}
        onOpenChange={(open) => setOpenDialog(open ? "edit" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <DeleteRequestDialog
        request={request}
        open={openDialog === "delete"}
        onOpenChange={(open) => setOpenDialog(open ? "delete" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <RequestDecisionDialog
        request={request}
        decision={decision}
        reason={reason}
        onReasonChange={setReason}
        isPending={
          decision === "approve"
            ? approveRequest.isPending
            : rejectRequest.isPending
        }
        error={
          decision === "approve" ? approveRequest.error : rejectRequest.error
        }
        onOpenChange={(open) => {
          if (!open && !isDeciding) {
            setDecision(null)
            setReason("")
          }
        }}
        onConfirm={() => {
          if (!decision) return
          const options = { request, reason: reason.trim() || undefined }
          const mutation =
            decision === "approve" ? approveRequest : rejectRequest
          mutation.mutate(options, {
            onSuccess: () => {
              setDecision(null)
              setReason("")
            },
          })
        }}
      />
    </>
  )
}

function RequestDecisionDialog({
  request,
  decision,
  reason,
  onReasonChange,
  isPending,
  error,
  onOpenChange,
  onConfirm,
}: {
  request: ProcurementRequest
  decision: "approve" | "reject" | null
  reason: string
  onReasonChange: (value: string) => void
  isPending: boolean
  error: unknown
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}) {
  const approving = decision === "approve"
  return (
    <ConfirmDialog
      open={decision !== null}
      onOpenChange={onOpenChange}
      title={approving ? "Approve this request?" : "Reject this request?"}
      description={
        approving
          ? `${request.item} will be available for quoting and ordering. Add an optional note for the requester.`
          : `${request.item} will be sent back to the requester. Add an optional reason so they know what to change.`
      }
      confirmLabel={approving ? "Approve request" : "Reject request"}
      pendingLabel={approving ? "Approving…" : "Rejecting…"}
      isPending={isPending}
      error={error}
      errorFallback={
        approving
          ? "Couldn't approve the request."
          : "Couldn't reject the request."
      }
      destructive={!approving}
      onConfirm={onConfirm}
    >
      <Field>
        <FieldLabel htmlFor="procurement-decision-reason">
          {approving ? "Note (optional)" : "Reason (optional)"}
        </FieldLabel>
        <Textarea
          id="procurement-decision-reason"
          rows={3}
          value={reason}
          onChange={(event) => onReasonChange(event.target.value)}
          placeholder={
            approving
              ? "e.g. Approved against the Q4 materials budget."
              : "e.g. Quantity exceeds the approved BOQ; revise and resubmit."
          }
          disabled={isPending}
        />
      </Field>
    </ConfirmDialog>
  )
}
