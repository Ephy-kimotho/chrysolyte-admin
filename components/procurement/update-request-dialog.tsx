"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { RequestFormFields } from "@/components/procurement/request-form-fields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useUpdateProcurementRequest } from "@/hooks/use-procurement"
import { getErrorMessage } from "@/lib/api/errors"
import { procurementRequestSchema } from "@/lib/schemas/procurement"
import {
  isProcurementUrgency,
  type ProcurementRequest,
  type ProcurementRequestFormValues,
} from "@/lib/types/procurement"

type UpdateRequestDialogProps = {
  request: ProcurementRequest
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateRequestDialog({
  request,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateRequestDialogProps) {
  const updateRequest = useUpdateProcurementRequest()

  function handleOpenChange(nextOpen: boolean) {
    if (updateRequest.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateRequest.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update request
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the details of {request.item}. The project stays the same.
          </DialogDescription>
        </DialogHeader>

        <UpdateRequestForm
          request={request}
          updateRequest={updateRequest}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateRequestForm({
  request,
  updateRequest,
  onUpdated,
}: {
  request: ProcurementRequest
  updateRequest: ReturnType<typeof useUpdateProcurementRequest>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProcurementRequestFormValues>({
    resolver: zodResolver(procurementRequestSchema),
    defaultValues: {
      projectId: request.projectId,
      item: request.item,
      qty: request.qty,
      unit: request.unit ?? "",
      purpose: request.purpose ?? "",
      urgency: isProcurementUrgency(request.urgency)
        ? request.urgency
        : "Normal",
    },
  })

  function onSubmit(data: ProcurementRequestFormValues) {
    updateRequest.mutate({ request, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateRequest.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateRequest.error,
            "We couldn't save the request. Try again."
          )}
        </p>
      )}

      <RequestFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-request-${request.id}`}
        projectLocked
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateRequest.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateRequest.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateRequest.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
