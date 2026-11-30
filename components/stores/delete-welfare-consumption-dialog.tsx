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
import { useDeleteWelfareConsumption } from "@/hooks/use-delete-welfare-consumption"
import { getErrorMessage } from "@/lib/api/errors"
import type { WelfareConsumption } from "@/lib/types/people"

type DeleteWelfareConsumptionDialogProps = {
  consumption: Pick<WelfareConsumption, "id" | "item" | "logDate" | "projectId">
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteWelfareConsumptionDialog({
  consumption,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DeleteWelfareConsumptionDialogProps) {
  const deleteConsumption = useDeleteWelfareConsumption()

  function handleOpenChange(nextOpen: boolean) {
    if (deleteConsumption.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deleteConsumption.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    // Stay open until the delete finishes, so a failure can be shown here.
    event.preventDefault()
    deleteConsumption.mutate(
      { consumption },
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
            Delete the {consumption.item} entry?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            The {consumption.item} logged for {consumption.projectId} on{" "}
            {consumption.logDate} will be removed. You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteConsumption.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deleteConsumption.error,
              "We couldn't delete this entry. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deleteConsumption.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteConsumption.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deleteConsumption.isPending ? "Deleting…" : "Delete entry"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
