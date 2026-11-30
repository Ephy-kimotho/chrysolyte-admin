"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import {
  Controller,
  useForm,
  type Control,
  type DefaultValues,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import { DatePicker } from "@/components/date-picker"
import { StaffCombobox } from "@/components/projects/staff-combobox"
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useCreatePpe, useUpdatePpe } from "@/hooks/use-ppe"
import { getErrorMessage } from "@/lib/api/errors"
import { ppeSchema } from "@/lib/schemas/safety-quality"
import type {
  PpeFormValues,
  PpeIssuance,
} from "@/lib/types/safety-quality"

function getDefaultValues(): DefaultValues<PpeFormValues> {
  return {
    staffId: "",
    item: "",
    qtyIssued: 1,
    issuedDate: format(new Date(), "yyyy-MM-dd"),
    condition: "",
  }
}

type PpeFormFieldsProps = {
  control: Control<PpeFormValues>
  register: UseFormRegister<PpeFormValues>
  errors: FieldErrors<PpeFormValues>
  idPrefix: string
  /** An issuance stays with the person it was issued to. */
  variant: "create" | "update"
}

function PpeFormFields({
  control,
  register,
  errors,
  idPrefix,
  variant,
}: PpeFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field data-invalid={!!errors.staffId}>
        <FieldLabel htmlFor={`${idPrefix}-staff`}>Staff member</FieldLabel>
        <Controller
          control={control}
          name="staffId"
          render={({ field }) => (
            <StaffCombobox
              id={`${idPrefix}-staff`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={(option) => field.onChange(option?.value ?? "")}
              onBlur={field.onBlur}
              disabled={variant === "update"}
              aria-invalid={!!errors.staffId}
            />
          )}
        />
        {variant === "update" && (
          <FieldDescription>
            An issuance stays with the person it was issued to.
          </FieldDescription>
        )}
        <FieldError>{errors.staffId?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.item}>
        <FieldLabel htmlFor={`${idPrefix}-item`}>Item</FieldLabel>
        <Input
          id={`${idPrefix}-item`}
          autoComplete="off"
          placeholder="e.g. Safety helmet"
          aria-invalid={!!errors.item}
          className={authInputClassName}
          {...register("item")}
        />
        <FieldError>{errors.item?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.qtyIssued}>
        <FieldLabel htmlFor={`${idPrefix}-qty`}>Quantity issued</FieldLabel>
        <Input
          id={`${idPrefix}-qty`}
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          aria-invalid={!!errors.qtyIssued}
          className={authInputClassName}
          {...register("qtyIssued", { valueAsNumber: true })}
        />
        <FieldError>{errors.qtyIssued?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.issuedDate}>
        <FieldLabel htmlFor={`${idPrefix}-issued-date`}>
          Date issued{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          control={control}
          name="issuedDate"
          render={({ field }) => (
            <DatePicker
              id={`${idPrefix}-issued-date`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              maxDate={new Date()}
              placeholder="Choose the date"
              aria-invalid={!!errors.issuedDate}
            />
          )}
        />
        <FieldError>{errors.issuedDate?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.condition} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-condition`}>
          Condition{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-condition`}
          autoComplete="off"
          placeholder="e.g. New"
          aria-invalid={!!errors.condition}
          className={authInputClassName}
          {...register("condition")}
        />
        <FieldError>{errors.condition?.message}</FieldError>
      </Field>
    </div>
  )
}

export function AddPpeDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createPpe = useCreatePpe(projectId)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PpeFormValues>({
    resolver: zodResolver(ppeSchema),
    defaultValues: getDefaultValues(),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createPpe.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createPpe.reset()
    }
  }

  function onSubmit(data: PpeFormValues) {
    createPpe.mutate(data, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          PPE issuance
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Issue PPE
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Record the item and quantity issued, and mark it returned when it
            comes back.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createPpe.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createPpe.error,
                "We couldn't record the issuance. Try again."
              )}
            </p>
          )}

          <PpeFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-ppe"
            variant="create"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createPpe.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createPpe.isPending}
              className="h-10 rounded-full px-5"
            >
              {createPpe.isPending ? "Recording…" : "Record issuance"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UpdatePpeDialogProps = {
  ppe: PpeIssuance
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdatePpeDialog({
  ppe,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdatePpeDialogProps) {
  const updatePpe = useUpdatePpe(ppe.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (updatePpe.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updatePpe.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update PPE issuance
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the details on record for {ppe.item}.
          </DialogDescription>
        </DialogHeader>

        <UpdatePpeForm
          ppe={ppe}
          updatePpe={updatePpe}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdatePpeForm({
  ppe,
  updatePpe,
  onUpdated,
}: {
  ppe: PpeIssuance
  updatePpe: ReturnType<typeof useUpdatePpe>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PpeFormValues>({
    resolver: zodResolver(ppeSchema),
    defaultValues: {
      staffId: ppe.staffId,
      item: ppe.item,
      qtyIssued: ppe.qtyIssued,
      issuedDate: ppe.issuedDate,
      condition: ppe.condition ?? "",
    },
  })

  function onSubmit(data: PpeFormValues) {
    updatePpe.mutate({ ppe, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updatePpe.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updatePpe.error,
            "We couldn't save the changes. Try again."
          )}
        </p>
      )}

      <PpeFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-ppe-${ppe.id}`}
        variant="update"
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updatePpe.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updatePpe.isPending}
          className="h-10 rounded-full px-5"
        >
          {updatePpe.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
