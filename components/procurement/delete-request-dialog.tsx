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
import { useDeleteProcurementRequest } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import type { ProcurementRequest } from "@/lib/types/procurement"

type DeleteRequestDialogProps = {
  request: ProcurementRequest
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteRequestDialog({
  request,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DeleteRequestDialogProps) {
  const deleteRequest = useDeleteProcurementRequest()

  function handleOpenChange(nextOpen: boolean) {
    if (deleteRequest.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deleteRequest.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    event.preventDefault()
    deleteRequest.mutate(
      { request },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="rounded-2xl"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold text-heading">
            Delete {request.item}?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            The request and every quotation collected for it will be removed.
            You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteRequest.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deleteRequest.error,
              "We couldn't delete the request. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deleteRequest.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteRequest.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deleteRequest.isPending ? "Deleting…" : "Delete request"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
