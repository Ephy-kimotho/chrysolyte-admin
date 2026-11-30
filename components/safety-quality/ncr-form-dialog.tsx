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
import { useCreateNcr, useUpdateNcr } from "@/hooks/use-ncrs"
import { getErrorMessage } from "@/lib/api/errors"
import { ncrSchema } from "@/lib/schemas/safety-quality"
import {
  ncrEditableStatuses,
  type Ncr,
  type NcrEditableStatus,
  type NcrFormValues,
} from "@/lib/types/safety-quality"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

function getDefaultValues(): DefaultValues<NcrFormValues> {
  return {
    ncrNumber: "",
    description: "",
    location: "",
    responsibleParty: "",
    correctiveAction: "",
    status: "Open",
  }
}

function toKnown<T extends string>(known: readonly T[], value: string) {
  return known.includes(value as T) ? (value as T) : undefined
}

type NcrFormFieldsProps = {
  control: Control<NcrFormValues>
  register: UseFormRegister<NcrFormValues>
  errors: FieldErrors<NcrFormValues>
  idPrefix: string
  /** The number is generated once and can't change. */
  variant: "create" | "update"
}

function NcrFormFields({
  control,
  register,
  errors,
  idPrefix,
  variant,
}: NcrFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {variant === "create" && (
        <Field data-invalid={!!errors.ncrNumber} className="sm:col-span-2">
          <FieldLabel htmlFor={`${idPrefix}-number`}>
            NCR number{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Input
            id={`${idPrefix}-number`}
            autoComplete="off"
            placeholder="Leave empty to generate one"
            aria-invalid={!!errors.ncrNumber}
            className={authInputClassName}
            {...register("ncrNumber")}
          />
          <FieldDescription>
            The API numbers it NCR-&lt;project&gt;-NNN when left empty.
          </FieldDescription>
          <FieldError>{errors.ncrNumber?.message}</FieldError>
        </Field>
      )}

      <Field data-invalid={!!errors.description} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-description`}>
          Description
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-description`}
          placeholder="e.g. Concrete cover below the specified minimum at column C4."
          aria-invalid={!!errors.description}
          className="max-h-60 min-h-28 rounded-xl bg-background/60 px-3.5 py-2.5"
          {...register("description")}
        />
        <FieldError>{errors.description?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.location}>
        <FieldLabel htmlFor={`${idPrefix}-location`}>
          Location{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-location`}
          autoComplete="off"
          placeholder="e.g. Block B, level 2"
          aria-invalid={!!errors.location}
          className={authInputClassName}
          {...register("location")}
        />
        <FieldError>{errors.location?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.responsibleParty}>
        <FieldLabel htmlFor={`${idPrefix}-responsible`}>
          Responsible party{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-responsible`}
          autoComplete="off"
          placeholder="e.g. Concrete subcontractor"
          aria-invalid={!!errors.responsibleParty}
          className={authInputClassName}
          {...register("responsibleParty")}
        />
        <FieldError>{errors.responsibleParty?.message}</FieldError>
      </Field>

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
                {ncrEditableStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status === "InProgress" ? "In progress" : status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.status?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.correctiveAction} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-corrective-action`}>
          Corrective action{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-corrective-action`}
          placeholder="e.g. Cover increased and the pour re-inspected."
          aria-invalid={!!errors.correctiveAction}
          className="max-h-60 min-h-24 rounded-xl bg-background/60 px-3.5 py-2.5"
          {...register("correctiveAction")}
        />
        <FieldDescription>
          Required before the NCR can be closed.
        </FieldDescription>
        <FieldError>{errors.correctiveAction?.message}</FieldError>
      </Field>
    </div>
  )
}

export function AddNcrDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createNcr = useCreateNcr(projectId)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NcrFormValues>({
    resolver: zodResolver(ncrSchema),
    defaultValues: getDefaultValues(),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createNcr.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createNcr.reset()
    }
  }

  function onSubmit(data: NcrFormValues) {
    createNcr.mutate(data, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          NCR
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Raise an NCR
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Record the non-conformance now; the corrective action can be added
            before it is closed.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createNcr.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createNcr.error,
                "We couldn't raise the NCR. Try again."
              )}
            </p>
          )}

          <NcrFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-ncr"
            variant="create"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createNcr.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createNcr.isPending}
              className="h-10 rounded-full px-5"
            >
              {createNcr.isPending ? "Raising…" : "Raise NCR"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UpdateNcrDialogProps = {
  ncr: Ncr
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateNcrDialog({
  ncr,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateNcrDialogProps) {
  const updateNcr = useUpdateNcr(ncr.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (updateNcr.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateNcr.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update {ncr.ncrNumber}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the details on record before it is closed.
          </DialogDescription>
        </DialogHeader>

        <UpdateNcrForm
          ncr={ncr}
          updateNcr={updateNcr}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateNcrForm({
  ncr,
  updateNcr,
  onUpdated,
}: {
  ncr: Ncr
  updateNcr: ReturnType<typeof useUpdateNcr>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NcrFormValues>({
    resolver: zodResolver(ncrSchema),
    defaultValues: {
      ncrNumber: ncr.ncrNumber,
      description: ncr.description,
      location: ncr.location ?? "",
      responsibleParty: ncr.responsibleParty ?? "",
      correctiveAction: ncr.correctiveAction ?? "",
      status:
        toKnown<NcrEditableStatus>(ncrEditableStatuses, ncr.status) ?? "Open",
    },
  })

  function onSubmit(data: NcrFormValues) {
    updateNcr.mutate({ ncr, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateNcr.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateNcr.error,
            "We couldn't save the changes. Try again."
          )}
        </p>
      )}

      <NcrFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-ncr-${ncr.id}`}
        variant="update"
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateNcr.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateNcr.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateNcr.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
