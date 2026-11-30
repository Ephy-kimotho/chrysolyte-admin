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

import { DeleteRequestDialog } from "@/components/procurement/delete-request-dialog"
import { RequestDetailDialog } from "@/components/procurement/request-detail-dialog"
import { UpdateRequestDialog } from "@/components/procurement/update-request-dialog"
import { Button } from "@/components/ui/button"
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
                onSelect={() => approveRequest.mutate({ request })}
              >
                <Check aria-hidden="true" />
                Approve request
              </DropdownMenuItem>
              <DropdownMenuItem
                className="h-9 px-2"
                disabled={isDeciding}
                onSelect={() => rejectRequest.mutate({ request })}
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
    </>
  )
}
