"use client"

import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import { ProjectCombobox } from "@/components/projects/project-combobox"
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
  procurementUrgencies,
  type ProcurementRequestFormValues,
} from "@/lib/types/procurement"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

const textareaClassName =
  "max-h-48 min-h-24 rounded-xl bg-background/60 px-3.5 py-2.5"

function OptionalLabel({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}{" "}
      <span className="font-normal text-muted-foreground">(optional)</span>
    </>
  )
}

type RequestFormFieldsProps = {
  control: Control<ProcurementRequestFormValues>
  register: UseFormRegister<ProcurementRequestFormValues>
  errors: FieldErrors<ProcurementRequestFormValues>
  /** Keeps field ids unique between the add and update forms. */
  idPrefix: string
  /** True when editing, since the API can't move a request between projects. */
  projectLocked?: boolean
}

/** The fields shared by the add and update request forms. */
export function RequestFormFields({
  control,
  register,
  errors,
  idPrefix,
  projectLocked,
}: RequestFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field
        data-invalid={!!errors.projectId}
        className="sm:col-span-2"
      >
        <FieldLabel htmlFor={`${idPrefix}-project`}>Project</FieldLabel>
        <Controller
          control={control}
          name="projectId"
          render={({ field }) => (
            <ProjectCombobox
              id={`${idPrefix}-project`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={(option) => field.onChange(option?.value ?? "")}
              onBlur={field.onBlur}
              disabled={projectLocked}
              aria-invalid={!!errors.projectId}
            />
          )}
        />
        {projectLocked ? (
          <FieldDescription className="text-xs">
            A request stays on the project it was raised for.
          </FieldDescription>
        ) : null}
        <FieldError>{errors.projectId?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.item}>
        <FieldLabel htmlFor={`${idPrefix}-item`}>Item</FieldLabel>
        <Input
          id={`${idPrefix}-item`}
          autoComplete="off"
          placeholder="e.g. Cement"
          aria-invalid={!!errors.item}
          className={authInputClassName}
          {...register("item")}
        />
        <FieldError>{errors.item?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.qty}>
        <FieldLabel htmlFor={`${idPrefix}-qty`}>Quantity</FieldLabel>
        <Input
          id={`${idPrefix}-qty`}
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          placeholder="e.g. 120"
          aria-invalid={!!errors.qty}
          className={authInputClassName}
          {...register("qty", { valueAsNumber: true })}
        />
        <FieldError>{errors.qty?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.unit}>
        <FieldLabel htmlFor={`${idPrefix}-unit`}>
          <OptionalLabel>Unit</OptionalLabel>
        </FieldLabel>
        <Input
          id={`${idPrefix}-unit`}
          autoComplete="off"
          placeholder="e.g. bags"
          aria-invalid={!!errors.unit}
          className={authInputClassName}
          {...register("unit")}
        />
        <FieldError>{errors.unit?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.urgency}>
        <FieldLabel htmlFor={`${idPrefix}-urgency`}>Urgency</FieldLabel>
        <Controller
          control={control}
          name="urgency"
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}
            >
              <SelectTrigger
                id={`${idPrefix}-urgency`}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={!!errors.urgency}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Choose the urgency" />
              </SelectTrigger>
              <SelectContent position="popper">
                {procurementUrgencies.map((urgency) => (
                  <SelectItem key={urgency} value={urgency}>
                    {urgency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.urgency?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.purpose} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-purpose`}>
          <OptionalLabel>Purpose</OptionalLabel>
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-purpose`}
          placeholder="e.g. Slab casting for block B, week 3"
          aria-invalid={!!errors.purpose}
          className={textareaClassName}
          {...register("purpose")}
        />
        <FieldDescription className="text-xs">
          Say what the item is for, so the approver has the context.
        </FieldDescription>
        <FieldError>{errors.purpose?.message}</FieldError>
      </Field>
    </div>
  )
}
