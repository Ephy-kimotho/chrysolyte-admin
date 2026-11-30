"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useForm, type DefaultValues } from "react-hook-form"

import { SupplierFormFields } from "@/components/procurement/supplier-form-fields"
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
import { useCreateSupplier } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import { supplierSchema } from "@/lib/schemas/procurement"
import type { SupplierFormValues } from "@/lib/types/procurement"

const defaultValues: DefaultValues<SupplierFormValues> = {
  name: "",
  contact: "",
  phone: "",
  email: "",
  address: "",
  categories: "",
}

/** Adds a supplier to the directory. */
export function AddSupplierDialog() {
  const [open, setOpen] = useState(false)
  const createSupplier = useCreateSupplier()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues,
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createSupplier.isPending) return
    setOpen(nextOpen)
    if (!nextOpen) {
      reset(defaultValues)
      createSupplier.reset()
    }
  }

  function onSubmit(data: SupplierFormValues) {
    createSupplier.mutate(
      { data },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Supplier
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Add a supplier
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Suppliers can be quoted against procurement requests and linked to
            purchase orders.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createSupplier.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createSupplier.error,
                "We couldn't add the supplier. Try again."
              )}
            </p>
          )}

          <SupplierFormFields
            register={register}
            errors={errors}
            idPrefix="add-supplier"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createSupplier.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createSupplier.isPending}
              className="h-10 rounded-full px-5"
            >
              {createSupplier.isPending ? "Adding…" : "Add supplier"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
