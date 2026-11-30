"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { PurchaseOrderFormFields } from "@/components/procurement/purchase-order-form-fields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdatePurchaseOrder } from "@/hooks/use-procurement"
import { toItemLines } from "@/lib/api/procurement"
import { getErrorMessage } from "@/lib/api/errors"
import { purchaseOrderSchema } from "@/lib/schemas/procurement"
import {
  purchaseOrderStatuses,
  type PurchaseOrder,
  type PurchaseOrderFormValues,
} from "@/lib/types/procurement"

type UpdatePurchaseOrderDialogProps = {
  purchaseOrder: PurchaseOrder
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdatePurchaseOrderDialog({
  purchaseOrder,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdatePurchaseOrderDialogProps) {
  const updatePurchaseOrder = useUpdatePurchaseOrder()

  function handleOpenChange(nextOpen: boolean) {
    if (updatePurchaseOrder.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updatePurchaseOrder.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-w-2xl gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update {purchaseOrder.number}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the supplier, items, total, delivery date or status. The
            project and quotation link stay the same.
          </DialogDescription>
        </DialogHeader>

        <UpdatePurchaseOrderForm
          purchaseOrder={purchaseOrder}
          updatePurchaseOrder={updatePurchaseOrder}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdatePurchaseOrderForm({
  purchaseOrder,
  updatePurchaseOrder,
  onUpdated,
}: {
  purchaseOrder: PurchaseOrder
  updatePurchaseOrder: ReturnType<typeof useUpdatePurchaseOrder>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    setValue,
    getValues,
    handleSubmit,
    formState: { errors },
  } = useForm<PurchaseOrderFormValues>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: {
      projectId: purchaseOrder.projectId,
      poNumber: purchaseOrder.number,
      supplierId: purchaseOrder.supplierId ?? "",
      requestId: "",
      quotationId: purchaseOrder.quotationId ?? "",
      expectedDelivery: purchaseOrder.expectedDelivery ?? "",
      items: toItemLines(purchaseOrder.items),
      totalAmount: purchaseOrder.totalAmount,
      status: purchaseOrderStatuses.find(
        (status) => status === purchaseOrder.status
      ),
    },
  })

  function onSubmit(data: PurchaseOrderFormValues) {
    updatePurchaseOrder.mutate(
      { purchaseOrder, data },
      { onSuccess: onUpdated }
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updatePurchaseOrder.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updatePurchaseOrder.error,
            "We couldn't save the purchase order. Try again."
          )}
        </p>
      )}

      <PurchaseOrderFormFields
        control={control}
        register={register}
        errors={errors}
        setValue={setValue}
        getValues={getValues}
        idPrefix={`update-purchase-order-${purchaseOrder.id}`}
        mode="edit"
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updatePurchaseOrder.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updatePurchaseOrder.isPending}
          className="h-10 rounded-full px-5"
        >
          {updatePurchaseOrder.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
