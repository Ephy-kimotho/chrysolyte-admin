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
import { useDeleteWelfareIssuance } from "@/hooks/use-delete-welfare-issuance"
import { getErrorMessage } from "@/lib/api/errors"
import type { WelfareIssuance } from "@/lib/types/people"

type DeleteWelfareIssuanceDialogProps = {
  issuance: Pick<WelfareIssuance, "id" | "item" | "issuedDate">
  staffName: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteWelfareIssuanceDialog({
  issuance,
  staffName,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DeleteWelfareIssuanceDialogProps) {
  const deleteIssuance = useDeleteWelfareIssuance()

  function handleOpenChange(nextOpen: boolean) {
    if (deleteIssuance.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deleteIssuance.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    // Stay open until the delete finishes, so a failure can be shown here.
    event.preventDefault()
    deleteIssuance.mutate(
      { issuance },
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
            Delete the {issuance.item} issuance?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            The {issuance.item} issued to {staffName} on {issuance.issuedDate}{" "}
            will be removed from the welfare record. You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteIssuance.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deleteIssuance.error,
              "We couldn't delete this issuance. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deleteIssuance.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteIssuance.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deleteIssuance.isPending ? "Deleting…" : "Delete issuance"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
