"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { SupplierFormFields } from "@/components/procurement/supplier-form-fields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateSupplier } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import { supplierSchema } from "@/lib/schemas/procurement"
import type { Supplier, SupplierFormValues } from "@/lib/types/procurement"

type UpdateSupplierDialogProps = {
  supplier: Supplier
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateSupplierDialog({
  supplier,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateSupplierDialogProps) {
  const updateSupplier = useUpdateSupplier()

  function handleOpenChange(nextOpen: boolean) {
    if (updateSupplier.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateSupplier.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update supplier
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the contact details or categories for {supplier.name}.
          </DialogDescription>
        </DialogHeader>

        {/* Mounts on every opening, so it starts from the current details. */}
        <UpdateSupplierForm
          supplier={supplier}
          updateSupplier={updateSupplier}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateSupplierForm({
  supplier,
  updateSupplier,
  onUpdated,
}: {
  supplier: Supplier
  updateSupplier: ReturnType<typeof useUpdateSupplier>
  onUpdated: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: supplier.name,
      contact: supplier.contact ?? "",
      phone: supplier.phone ?? "",
      email: supplier.email ?? "",
      address: supplier.address ?? "",
      categories: supplier.categories.join(", "),
    },
  })

  function onSubmit(data: SupplierFormValues) {
    updateSupplier.mutate({ supplier, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateSupplier.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateSupplier.error,
            "We couldn't save the supplier. Try again."
          )}
        </p>
      )}

      <SupplierFormFields
        register={register}
        errors={errors}
        idPrefix={`update-supplier-${supplier.id}`}
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateSupplier.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateSupplier.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateSupplier.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
