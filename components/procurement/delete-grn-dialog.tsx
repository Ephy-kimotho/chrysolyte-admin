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
import { useDeleteGrn } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import type { Grn } from "@/lib/types/procurement"

type DeleteGrnDialogProps = {
  grn: Grn
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteGrnDialog({
  grn,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DeleteGrnDialogProps) {
  const deleteGrn = useDeleteGrn()

  function handleOpenChange(nextOpen: boolean) {
    if (deleteGrn.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deleteGrn.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    event.preventDefault()
    deleteGrn.mutate({ grn }, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="rounded-2xl"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold text-heading">
            Delete {grn.number}?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            The goods received note will be removed. The API does not reverse
            stock that was already added to the project store, so check the
            store after deleting.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteGrn.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deleteGrn.error,
              "We couldn't delete the goods received note. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deleteGrn.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteGrn.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deleteGrn.isPending ? "Deleting…" : "Delete GRN"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
