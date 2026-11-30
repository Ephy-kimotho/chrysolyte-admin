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
import { useDeleteWage } from "@/hooks/use-delete-wage"
import { getErrorMessage } from "@/lib/api/errors"
import type { WageRecord } from "@/lib/types/wages"

type DeleteWageDialogProps = {
  wage: Pick<WageRecord, "id" | "projectId" | "weekStart">
  workerName: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteWageDialog({
  wage,
  workerName,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DeleteWageDialogProps) {
  const deleteWage = useDeleteWage()

  function handleOpenChange(nextOpen: boolean) {
    if (deleteWage.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deleteWage.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    // Stay open until the delete finishes, so a failure can be shown here.
    event.preventDefault()
    deleteWage.mutate(
      { wage, workerName },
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
            Delete {workerName}&apos;s wages?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            The week starting {wage.weekStart} will be removed from this
            project&apos;s wages. You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteWage.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deleteWage.error,
              "We couldn't delete this wage record. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deleteWage.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteWage.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deleteWage.isPending ? "Deleting…" : "Delete wage record"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
