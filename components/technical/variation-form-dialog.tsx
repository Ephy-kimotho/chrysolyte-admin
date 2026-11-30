"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  useCreateVariation,
  useUpdateVariation,
} from "@/hooks/use-variations"
import { getErrorMessage } from "@/lib/api/errors"
import { variationSchema } from "@/lib/schemas/technical"
import {
  variationEditableStatuses,
  type Variation,
  type VariationEditableStatus,
  type VariationFormValues,
} from "@/lib/types/technical"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

function getDefaultValues(): DefaultValues<VariationFormValues> {
  return {
    variationNumber: "",
    description: "",
    instructedBy: "",
    instructionDate: "",
    costImplication: "",
    programmeImplication: "",
    status: "Pending",
  }
}

function toKnown<T extends string>(known: readonly T[], value: string) {
  return known.includes(value as T) ? (value as T) : undefined
}

type VariationFormFieldsProps = {
  control: Control<VariationFormValues>
  register: UseFormRegister<VariationFormValues>
  errors: FieldErrors<VariationFormValues>
  idPrefix: string
  /** The number is generated once and can't change. */
  variant: "create" | "update"
}

function VariationFormFields({
  control,
  register,
  errors,
  idPrefix,
  variant,
}: VariationFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {variant === "create" && (
        <Field data-invalid={!!errors.variationNumber} className="sm:col-span-2">
          <FieldLabel htmlFor={`${idPrefix}-number`}>
            Variation number{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Input
            id={`${idPrefix}-number`}
            autoComplete="off"
            placeholder="Leave empty to generate one"
            aria-invalid={!!errors.variationNumber}
            className={authInputClassName}
            {...register("variationNumber")}
          />
          <FieldDescription>
            The API numbers it VAR-&lt;project&gt;-NNN when left empty.
          </FieldDescription>
          <FieldError>{errors.variationNumber?.message}</FieldError>
        </Field>
      )}

      <Field data-invalid={!!errors.description} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-description`}>
          Description
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-description`}
          placeholder="e.g. Additional drainage run instructed at the east elevation."
          aria-invalid={!!errors.description}
          className="max-h-60 min-h-28 rounded-xl bg-background/60 px-3.5 py-2.5"
          {...register("description")}
        />
        <FieldError>{errors.description?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.instructedBy}>
        <FieldLabel htmlFor={`${idPrefix}-instructed-by`}>
          Instructed by{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          control={control}
          name="instructedBy"
          render={({ field }) => (
            <StaffCombobox
              id={`${idPrefix}-instructed-by`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={(option) => field.onChange(option?.value ?? "")}
              onBlur={field.onBlur}
              clearable
              aria-invalid={!!errors.instructedBy}
            />
          )}
        />
        <FieldError>{errors.instructedBy?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.instructionDate}>
        <FieldLabel htmlFor={`${idPrefix}-instruction-date`}>
          Instruction date{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          control={control}
          name="instructionDate"
          render={({ field }) => (
            <DatePicker
              id={`${idPrefix}-instruction-date`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Choose the date"
              aria-invalid={!!errors.instructionDate}
            />
          )}
        />
        <FieldError>{errors.instructionDate?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.costImplication}>
        <FieldLabel htmlFor={`${idPrefix}-cost`}>
          Cost implication (KES){" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-cost`}
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          placeholder="e.g. 250000"
          aria-invalid={!!errors.costImplication}
          className={authInputClassName}
          {...register("costImplication")}
        />
        <FieldError>{errors.costImplication?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.programmeImplication}>
        <FieldLabel htmlFor={`${idPrefix}-programme`}>
          Programme impact (days){" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-programme`}
          type="number"
          inputMode="numeric"
          step={1}
          placeholder="e.g. 7, or -3 to shorten"
          aria-invalid={!!errors.programmeImplication}
          className={authInputClassName}
          {...register("programmeImplication")}
        />
        <FieldDescription>
          Positive days extend the programme; negative days shorten it.
        </FieldDescription>
        <FieldError>{errors.programmeImplication?.message}</FieldError>
      </Field>

      {variant === "update" && (
        <Field data-invalid={!!errors.status}>
          <FieldLabel htmlFor={`${idPrefix}-status`}>Status</FieldLabel>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value ?? ""}
                onValueChange={field.onChange}
              >
                <SelectTrigger
                  id={`${idPrefix}-status`}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  aria-invalid={!!errors.status}
                  className={selectTriggerClassName}
                >
                  <SelectValue placeholder="Choose the status" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {variationEditableStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status === "UnderReview" ? "Under review" : status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError>{errors.status?.message}</FieldError>
        </Field>
      )}
    </div>
  )
}

export function AddVariationDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createVariation = useCreateVariation(projectId)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VariationFormValues>({
    resolver: zodResolver(variationSchema),
    defaultValues: getDefaultValues(),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createVariation.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createVariation.reset()
    }
  }

  function onSubmit(data: VariationFormValues) {
    createVariation.mutate(data, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Variation
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Raise a variation
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            It starts pending until it is approved or rejected.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createVariation.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createVariation.error,
                "We couldn't raise the variation. Try again."
              )}
            </p>
          )}

          <VariationFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-variation"
            variant="create"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createVariation.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createVariation.isPending}
              className="h-10 rounded-full px-5"
            >
              {createVariation.isPending ? "Raising…" : "Raise variation"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UpdateVariationDialogProps = {
  variation: Variation
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateVariationDialog({
  variation,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateVariationDialogProps) {
  const updateVariation = useUpdateVariation(variation.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (updateVariation.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateVariation.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update {variation.variationNumber}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the details on record before it is decided.
          </DialogDescription>
        </DialogHeader>

        <UpdateVariationForm
          variation={variation}
          updateVariation={updateVariation}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateVariationForm({
  variation,
  updateVariation,
  onUpdated,
}: {
  variation: Variation
  updateVariation: ReturnType<typeof useUpdateVariation>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VariationFormValues>({
    resolver: zodResolver(variationSchema),
    defaultValues: {
      variationNumber: variation.variationNumber,
      description: variation.description,
      instructedBy: variation.instructedBy ?? "",
      instructionDate: variation.instructionDate ?? "",
      costImplication:
        variation.costImplication === null
          ? ""
          : String(variation.costImplication),
      programmeImplication:
        variation.programmeImplication === null
          ? ""
          : String(variation.programmeImplication),
      status:
        toKnown<VariationEditableStatus>(
          variationEditableStatuses,
          variation.status
        ) ?? "Pending",
    },
  })

  function onSubmit(data: VariationFormValues) {
    updateVariation.mutate({ variation, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateVariation.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateVariation.error,
            "We couldn't save the changes. Try again."
          )}
        </p>
      )}

      <VariationFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-variation-${variation.id}`}
        variant="update"
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateVariation.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateVariation.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateVariation.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
