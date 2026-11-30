"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useForm, type DefaultValues } from "react-hook-form"

import { PurchaseOrderFormFields } from "@/components/procurement/purchase-order-form-fields"
import { tableCardActionClassName } from "@/components/table-card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useCreatePurchaseOrder } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import { purchaseOrderSchema } from "@/lib/schemas/procurement"
import type { PurchaseOrderFormValues } from "@/lib/types/procurement"

function emptyValues(
  projectId?: string
): DefaultValues<PurchaseOrderFormValues> {
  return {
    projectId: projectId ?? "",
    poNumber: "",
    supplierId: "",
    requestId: "",
    quotationId: "",
    expectedDelivery: "",
    items: [{ item: "", qty: 1, unit: "" }],
  }
}

type AddPurchaseOrderDialogProps = {
  /** Prefills the project when the tab is filtered to one. */
  defaultProjectId?: string
}

/** Issues a purchase order, optionally linked to a request's quote. */
export function AddPurchaseOrderDialog({
  defaultProjectId,
}: AddPurchaseOrderDialogProps) {
  const [open, setOpen] = useState(false)
  const createPurchaseOrder = useCreatePurchaseOrder()
  const {
    control,
    register,
    setValue,
    getValues,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PurchaseOrderFormValues>({
    resolver: zodResolver(purchaseOrderSchema),
    defaultValues: emptyValues(defaultProjectId),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createPurchaseOrder.isPending) return
    if (nextOpen) reset(emptyValues(defaultProjectId))
    setOpen(nextOpen)
    if (!nextOpen) createPurchaseOrder.reset()
  }

  function onSubmit(data: PurchaseOrderFormValues) {
    createPurchaseOrder.mutate(
      { data },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Purchase order
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Create a purchase order
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Issue an order to a supplier. Link a request&apos;s winning
            quotation to keep the paper trail together.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createPurchaseOrder.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createPurchaseOrder.error,
                "We couldn't create the purchase order. Try again."
              )}
            </p>
          )}

          <PurchaseOrderFormFields
            control={control}
            register={register}
            errors={errors}
            setValue={setValue}
            getValues={getValues}
            idPrefix="add-purchase-order"
            mode="create"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createPurchaseOrder.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createPurchaseOrder.isPending}
              className="h-10 rounded-full px-5"
            >
              {createPurchaseOrder.isPending
                ? "Creating…"
                : "Create purchase order"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
