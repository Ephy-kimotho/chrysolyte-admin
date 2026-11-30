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
import { useMarkPurchaseOrderDelivered } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import type { PurchaseOrder } from "@/lib/types/procurement"

type DeliverPurchaseOrderDialogProps = {
  purchaseOrder: PurchaseOrder
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function DeliverPurchaseOrderDialog({
  purchaseOrder,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: DeliverPurchaseOrderDialogProps) {
  const markDelivered = useMarkPurchaseOrderDelivered()

  function handleOpenChange(nextOpen: boolean) {
    if (markDelivered.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) markDelivered.reset()
  }

  function handleDeliver(event: React.MouseEvent) {
    event.preventDefault()
    markDelivered.mutate(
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
            Mark {purchaseOrder.number} as delivered?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            The order moves to Fully delivered. Record a goods received note on
            the GRNs tab so the delivery and stock update stay on record.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {markDelivered.isError && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              markDelivered.error,
              "We couldn't mark the order as delivered. Try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={markDelivered.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={markDelivered.isPending}
            onClick={handleDeliver}
            className="h-10 rounded-full px-5"
          >
            {markDelivered.isPending ? "Marking…" : "Mark delivered"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
