"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useForm, type DefaultValues } from "react-hook-form"

import { RequestFormFields } from "@/components/procurement/request-form-fields"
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
import { useCreateProcurementRequest } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import { procurementRequestSchema } from "@/lib/schemas/procurement"
import type { ProcurementRequestFormValues } from "@/lib/types/procurement"

function emptyValues(projectId?: string): DefaultValues<ProcurementRequestFormValues> {
  return {
    projectId: projectId ?? "",
    item: "",
    unit: "",
    purpose: "",
    urgency: "Normal",
  }
}

type AddRequestDialogProps = {
  /** Prefills the project when the tab is filtered to one. */
  defaultProjectId?: string
}

/** Raises a new procurement request as a Draft. */
export function AddRequestDialog({ defaultProjectId }: AddRequestDialogProps) {
  const [open, setOpen] = useState(false)
  const createRequest = useCreateProcurementRequest()
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProcurementRequestFormValues>({
    resolver: zodResolver(procurementRequestSchema),
    defaultValues: emptyValues(defaultProjectId),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createRequest.isPending) return
    if (nextOpen) reset(emptyValues(defaultProjectId))
    setOpen(nextOpen)
    if (!nextOpen) createRequest.reset()
  }

  function onSubmit(data: ProcurementRequestFormValues) {
    createRequest.mutate(
      { data },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Request
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Raise a procurement request
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            The request starts as a Draft. Submit it for approval, then collect
            quotations from suppliers.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createRequest.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createRequest.error,
                "We couldn't create the request. Try again."
              )}
            </p>
          )}

          <RequestFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-request"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createRequest.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createRequest.isPending}
              className="h-10 rounded-full px-5"
            >
              {createRequest.isPending ? "Creating…" : "Create request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
