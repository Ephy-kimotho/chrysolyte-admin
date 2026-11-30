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
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  useCreateIncident,
  useUpdateIncident,
} from "@/hooks/use-incidents"
import { getErrorMessage } from "@/lib/api/errors"
import { incidentSchema } from "@/lib/schemas/safety-quality"
import {
  incidentTypes,
  severities,
  type Incident,
  type IncidentFormValues,
  type IncidentType,
  type Severity,
} from "@/lib/types/safety-quality"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

function getDefaultValues(): DefaultValues<IncidentFormValues> {
  return {
    incidentDate: format(new Date(), "yyyy-MM-dd"),
    description: "",
    injuredPartyId: "",
    actionTaken: "",
  }
}

function toKnown<T extends string>(known: readonly T[], value: string) {
  return known.includes(value as T) ? (value as T) : undefined
}

const incidentTypeLabels: Record<string, string> = {
  NearMiss: "Near miss",
  PropertyDamage: "Property damage",
}

type IncidentFormFieldsProps = {
  control: Control<IncidentFormValues>
  register: UseFormRegister<IncidentFormValues>
  errors: FieldErrors<IncidentFormValues>
  idPrefix: string
}

function IncidentFormFields({
  control,
  register,
  errors,
  idPrefix,
}: IncidentFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field data-invalid={!!errors.incidentDate}>
        <FieldLabel htmlFor={`${idPrefix}-date`}>Incident date</FieldLabel>
        <Controller
          control={control}
          name="incidentDate"
          render={({ field }) => (
            <DatePicker
              id={`${idPrefix}-date`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              maxDate={new Date()}
              placeholder="Choose the date"
              aria-invalid={!!errors.incidentDate}
            />
          )}
        />
        <FieldError>{errors.incidentDate?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.type}>
        <FieldLabel htmlFor={`${idPrefix}-type`}>Type</FieldLabel>
        <Controller
          control={control}
          name="type"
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
                aria-invalid={!!errors.type}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Choose the type" />
              </SelectTrigger>
              <SelectContent position="popper">
                {incidentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {incidentTypeLabels[type] ?? type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.type?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.severity}>
        <FieldLabel htmlFor={`${idPrefix}-severity`}>Severity</FieldLabel>
        <Controller
          control={control}
          name="severity"
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}
            >
              <SelectTrigger
                id={`${idPrefix}-severity`}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={!!errors.severity}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Choose the severity" />
              </SelectTrigger>
              <SelectContent position="popper">
                {severities.map((severity) => (
                  <SelectItem key={severity} value={severity}>
                    {severity}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.severity?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.injuredPartyId}>
        <FieldLabel htmlFor={`${idPrefix}-injured-party`}>
          Injured party{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          control={control}
          name="injuredPartyId"
          render={({ field }) => (
            <StaffCombobox
              id={`${idPrefix}-injured-party`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={(option) => field.onChange(option?.value ?? "")}
              onBlur={field.onBlur}
              clearable
              aria-invalid={!!errors.injuredPartyId}
            />
          )}
        />
        <FieldError>{errors.injuredPartyId?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.description} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-description`}>
          What happened
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-description`}
          placeholder="e.g. A worker slipped on an oily walkway near the site office."
          aria-invalid={!!errors.description}
          className="max-h-60 min-h-28 rounded-xl bg-background/60 px-3.5 py-2.5"
          {...register("description")}
        />
        <FieldError>{errors.description?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.actionTaken} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-action`}>
          Action taken{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-action`}
          placeholder="e.g. Walkway cleaned and a non-slip mat laid."
          aria-invalid={!!errors.actionTaken}
          className="max-h-60 min-h-24 rounded-xl bg-background/60 px-3.5 py-2.5"
          {...register("actionTaken")}
        />
        <FieldError>{errors.actionTaken?.message}</FieldError>
      </Field>
    </div>
  )
}

export function AddIncidentDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createIncident = useCreateIncident(projectId)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IncidentFormValues>({
    resolver: zodResolver(incidentSchema),
    defaultValues: getDefaultValues(),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createIncident.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createIncident.reset()
    }
  }

  function onSubmit(data: IncidentFormValues) {
    createIncident.mutate(data, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Incident
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Report an incident
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Open incidents surface on the director&apos;s risk panel until they
            are closed.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createIncident.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createIncident.error,
                "We couldn't report the incident. Try again."
              )}
            </p>
          )}

          <IncidentFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-incident"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createIncident.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createIncident.isPending}
              className="h-10 rounded-full px-5"
            >
              {createIncident.isPending ? "Reporting…" : "Report incident"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UpdateIncidentDialogProps = {
  incident: Incident
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateIncidentDialog({
  incident,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateIncidentDialogProps) {
  const updateIncident = useUpdateIncident(incident.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (updateIncident.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateIncident.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update incident
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the details on record for the {incident.incidentDate}{" "}
            incident.
          </DialogDescription>
        </DialogHeader>

        <UpdateIncidentForm
          incident={incident}
          updateIncident={updateIncident}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateIncidentForm({
  incident,
  updateIncident,
  onUpdated,
}: {
  incident: Incident
  updateIncident: ReturnType<typeof useUpdateIncident>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IncidentFormValues>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      incidentDate: incident.incidentDate,
      type: toKnown<IncidentType>(incidentTypes, incident.type),
      severity: toKnown<Severity>(severities, incident.severity),
      injuredPartyId: incident.injuredPartyId ?? "",
      description: incident.description,
      actionTaken: incident.actionTaken ?? "",
    },
  })

  function onSubmit(data: IncidentFormValues) {
    updateIncident.mutate({ incident, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateIncident.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateIncident.error,
            "We couldn't save the changes. Try again."
          )}
        </p>
      )}

      <IncidentFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-incident-${incident.id}`}
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateIncident.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateIncident.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateIncident.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
