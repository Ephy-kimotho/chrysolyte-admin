"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { Controller, useForm } from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import { DatePicker } from "@/components/date-picker"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useReturnWelfareIssuance } from "@/hooks/use-return-welfare-issuance"
import { getErrorMessage } from "@/lib/api/errors"
import { returnWelfareIssuanceSchema } from "@/lib/schemas/people"
import type {
  ReturnWelfareIssuanceFormValues,
  WelfareIssuance,
} from "@/lib/types/people"

type ReturnWelfareIssuanceDialogProps = {
  issuance: Pick<WelfareIssuance, "id" | "item" | "condition" | "issuedDate">
  staffName: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function ReturnWelfareIssuanceDialog({
  issuance,
  staffName,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: ReturnWelfareIssuanceDialogProps) {
  const returnIssuance = useReturnWelfareIssuance()
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReturnWelfareIssuanceFormValues>({
    resolver: zodResolver(returnWelfareIssuanceSchema),
    defaultValues: {
      returnedDate: format(new Date(), "yyyy-MM-dd"),
      condition: issuance.condition ?? "",
    },
  })

  function handleOpenChange(nextOpen: boolean) {
    if (returnIssuance.isPending) return
    onOpenChange(nextOpen)
    if (nextOpen) {
      reset({
        returnedDate: format(new Date(), "yyyy-MM-dd"),
        condition: issuance.condition ?? "",
      })
      returnIssuance.reset()
    }
  }

  function onSubmit(data: ReturnWelfareIssuanceFormValues) {
    returnIssuance.mutate(
      { issuance, staffName, data },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Return {issuance.item}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Records that {staffName} brought back the item issued on{" "}
            {issuance.issuedDate}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {returnIssuance.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                returnIssuance.error,
                "We couldn't record the return. Try again."
              )}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.returnedDate}>
              <FieldLabel htmlFor="return-date">Returned on</FieldLabel>
              <Controller
                control={control}
                name="returnedDate"
                render={({ field }) => (
                  <DatePicker
                    id="return-date"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    maxDate={new Date()}
                    aria-invalid={!!errors.returnedDate}
                  />
                )}
              />
              <FieldError>{errors.returnedDate?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.condition}>
              <FieldLabel htmlFor="return-condition">
                Condition{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                id="return-condition"
                autoComplete="off"
                placeholder="e.g. Good"
                aria-invalid={!!errors.condition}
                className={authInputClassName}
                {...register("condition")}
              />
              <FieldError>{errors.condition?.message}</FieldError>
            </Field>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={returnIssuance.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={returnIssuance.isPending}
              className="h-10 rounded-full px-5"
            >
              {returnIssuance.isPending ? "Saving…" : "Record return"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
