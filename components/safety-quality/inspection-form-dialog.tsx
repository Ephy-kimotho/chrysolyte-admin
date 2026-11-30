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
  useCreateInspection,
  useUpdateInspection,
} from "@/hooks/use-inspections"
import { getErrorMessage } from "@/lib/api/errors"
import { inspectionSchema } from "@/lib/schemas/safety-quality"
import {
  inspectionResults,
  inspectionTypes,
  type Inspection,
  type InspectionFormValues,
  type InspectionResult,
  type InspectionType,
} from "@/lib/types/safety-quality"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

function getDefaultValues(): DefaultValues<InspectionFormValues> {
  return {
    inspectionDate: format(new Date(), "yyyy-MM-dd"),
    inspector: "",
    overallResult: "Pass",
    notes: "",
  }
}

function toKnown<T extends string>(known: readonly T[], value: string) {
  return known.includes(value as T) ? (value as T) : undefined
}

const inspectionTypeLabels: Record<string, string> = {
  MEP: "MEP",
  ConditionalPass: "Conditional pass",
}

const resultLabels: Record<string, string> = {
  ConditionalPass: "Conditional pass",
}

type InspectionFormFieldsProps = {
  control: Control<InspectionFormValues>
  register: UseFormRegister<InspectionFormValues>
  errors: FieldErrors<InspectionFormValues>
  idPrefix: string
}

function InspectionFormFields({
  control,
  register,
  errors,
  idPrefix,
}: InspectionFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field data-invalid={!!errors.inspectionType}>
        <FieldLabel htmlFor={`${idPrefix}-type`}>
          Inspection type
        </FieldLabel>
        <Controller
          control={control}
          name="inspectionType"
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}
            >
              <SelectTrigger
                id={`${idPrefix}-type`}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={!!errors.inspectionType}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Choose the type" />
              </SelectTrigger>
              <SelectContent position="popper">
                {inspectionTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {inspectionTypeLabels[type] ?? type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.inspectionType?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.inspectionDate}>
        <FieldLabel htmlFor={`${idPrefix}-date`}>Inspection date</FieldLabel>
        <Controller
          control={control}
          name="inspectionDate"
          render={({ field }) => (
            <DatePicker
              id={`${idPrefix}-date`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder="Choose the date"
              aria-invalid={!!errors.inspectionDate}
            />
          )}
        />
        <FieldError>{errors.inspectionDate?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.inspector}>
        <FieldLabel htmlFor={`${idPrefix}-inspector`}>
          Inspector{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-inspector`}
          autoComplete="off"
          placeholder="e.g. Jane Wanjiku"
          aria-invalid={!!errors.inspector}
          className={authInputClassName}
          {...register("inspector")}
        />
        <FieldError>{errors.inspector?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.overallResult}>
        <FieldLabel htmlFor={`${idPrefix}-result`}>Overall result</FieldLabel>
        <Controller
          control={control}
          name="overallResult"
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}
            >
              <SelectTrigger
                id={`${idPrefix}-result`}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={!!errors.overallResult}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Choose the result" />
              </SelectTrigger>
              <SelectContent position="popper">
                {inspectionResults.map((result) => (
                  <SelectItem key={result} value={result}>
                    {resultLabels[result] ?? result}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.overallResult?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.notes} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-notes`}>
          Notes{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-notes`}
          placeholder="e.g. Minor cracking noted at the stair core; monitor before handover."
          aria-invalid={!!errors.notes}
          className="max-h-60 min-h-28 rounded-xl bg-background/60 px-3.5 py-2.5"
          {...register("notes")}
        />
        <FieldError>{errors.notes?.message}</FieldError>
      </Field>
    </div>
  )
}

export function AddInspectionDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createInspection = useCreateInspection(projectId)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InspectionFormValues>({
    resolver: zodResolver(inspectionSchema),
    defaultValues: getDefaultValues(),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createInspection.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createInspection.reset()
    }
  }

  function onSubmit(data: InspectionFormValues) {
    createInspection.mutate(data, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Inspection
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Record an inspection
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Log the inspection type, date, inspector and overall result.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createInspection.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createInspection.error,
                "We couldn't record the inspection. Try again."
              )}
            </p>
          )}

          <InspectionFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-inspection"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createInspection.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createInspection.isPending}
              className="h-10 rounded-full px-5"
            >
              {createInspection.isPending ? "Recording…" : "Record inspection"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UpdateInspectionDialogProps = {
  inspection: Inspection
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateInspectionDialog({
  inspection,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateInspectionDialogProps) {
  const updateInspection = useUpdateInspection(inspection.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (updateInspection.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateInspection.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update inspection
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the details on record for the{" "}
            {inspection.inspectionType} inspection.
          </DialogDescription>
        </DialogHeader>

        <UpdateInspectionForm
          inspection={inspection}
          updateInspection={updateInspection}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateInspectionForm({
  inspection,
  updateInspection,
  onUpdated,
}: {
  inspection: Inspection
  updateInspection: ReturnType<typeof useUpdateInspection>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InspectionFormValues>({
    resolver: zodResolver(inspectionSchema),
    defaultValues: {
      inspectionDate: inspection.inspectionDate,
      inspector: inspection.inspector ?? "",
      overallResult:
        toKnown<InspectionResult>(
          inspectionResults,
          inspection.overallResult
        ) ?? "Pass",
      notes: inspection.notes ?? "",
      inspectionType: toKnown<InspectionType>(
        inspectionTypes,
        inspection.inspectionType
      ),
    },
  })

  function onSubmit(data: InspectionFormValues) {
    updateInspection.mutate({ inspection, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateInspection.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateInspection.error,
            "We couldn't save the changes. Try again."
          )}
        </p>
      )}

      <InspectionFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-inspection-${inspection.id}`}
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateInspection.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateInspection.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateInspection.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
