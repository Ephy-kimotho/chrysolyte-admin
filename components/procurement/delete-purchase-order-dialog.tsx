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
import { useDeletePurchaseOrder } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import type { PurchaseOrder } from "@/lib/types/procurement"

type DeletePurchaseOrderDialogProps = {
  purchaseOrder: PurchaseOrder
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function DeletePurchaseOrderDialog({
  purchaseOrder,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DeletePurchaseOrderDialogProps) {
  const deletePurchaseOrder = useDeletePurchaseOrder()

  function handleOpenChange(nextOpen: boolean) {
    if (deletePurchaseOrder.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) deletePurchaseOrder.reset()
  }

  function handleDelete(event: React.MouseEvent) {
    event.preventDefault()
    deletePurchaseOrder.mutate(
      { purchaseOrder },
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
            Delete {purchaseOrder.number}?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            The purchase order will be removed. Goods received notes that link
            to it may make the API refuse the delete. You can&apos;t undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {deletePurchaseOrder.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              deletePurchaseOrder.error,
              "We couldn't delete the purchase order. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={deletePurchaseOrder.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deletePurchaseOrder.isPending}
            onClick={handleDelete}
            className="h-10 rounded-full px-5"
          >
            {deletePurchaseOrder.isPending ? "Deleting…" : "Delete order"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
