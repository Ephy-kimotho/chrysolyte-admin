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
import { useDeleteSupplier } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import type { Supplier } from "@/lib/types/procurement"

type DeleteSupplierDialogProps = {
  supplier: Supplier
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function DeleteSupplierDialog({
  supplier,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DeleteSupplierDialogProps) {
  const deleteSupplier = useDeleteSupplier()

  function handleOpenChange(nextOpen: boolean) {
    if (deleteSupplier.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deleteSupplier.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    event.preventDefault()
    deleteSupplier.mutate(
      { supplier },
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
            Delete {supplier.name}?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            The supplier will be removed from the directory. Quotations and
            purchase orders that already reference them keep their records, so
            the API may refuse the delete. You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deleteSupplier.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deleteSupplier.error,
              "We couldn't delete the supplier. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deleteSupplier.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleteSupplier.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deleteSupplier.isPending ? "Deleting…" : "Delete supplier"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
