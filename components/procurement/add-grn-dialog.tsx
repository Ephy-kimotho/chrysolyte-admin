"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useForm, type DefaultValues } from "react-hook-form"

import { GrnFormFields } from "@/components/procurement/grn-form-fields"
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
import { useCreateGrn } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import { grnSchema } from "@/lib/schemas/procurement"
import type { GrnFormValues } from "@/lib/types/procurement"

function emptyValues(projectId?: string): DefaultValues<GrnFormValues> {
  return {
    projectId: projectId ?? "",
    purchaseOrderId: "",
    items: [{ item: "", qty: 1, unit: "" }],
    photoUrls: "",
    updateStore: false,
  }
}

type AddGrnDialogProps = {
  /** Prefills the project when the tab is filtered to one. */
  defaultProjectId?: string
}

/** Records a delivery as a goods received note. */
export function AddGrnDialog({ defaultProjectId }: AddGrnDialogProps) {
  const [open, setOpen] = useState(false)
  const createGrn = useCreateGrn()
  const {
    control,
    register,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<GrnFormValues>({
    resolver: zodResolver(grnSchema),
    defaultValues: emptyValues(defaultProjectId),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createGrn.isPending) return
    if (nextOpen) reset(emptyValues(defaultProjectId))
    setOpen(nextOpen)
    if (!nextOpen) createGrn.reset()
  }

  function onSubmit(data: GrnFormValues) {
    createGrn.mutate({ data }, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          GRN
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Record goods received
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Capture what actually arrived, link it to a purchase order, and
            optionally update the project&apos;s store in the same step.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createGrn.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createGrn.error,
                "We couldn't record the delivery. Try again."
              )}
            </p>
          )}

          <GrnFormFields
            control={control}
            register={register}
            errors={errors}
            setValue={setValue}
            idPrefix="add-grn"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createGrn.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createGrn.isPending}
              className="h-10 rounded-full px-5"
            >
              {createGrn.isPending ? "Recording…" : "Record GRN"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
