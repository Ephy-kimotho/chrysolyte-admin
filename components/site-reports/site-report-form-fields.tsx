"use client"

import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form"

import { DatePicker } from "@/components/date-picker"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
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
  siteReportVisibilities,
  siteReportVisibilityLabels,
  type SiteReportFormValues,
} from "@/lib/types/site-reports"

const inputClassName = "h-11 rounded-xl bg-background/60 px-3.5"
const textareaClassName =
  "max-h-60 min-h-24 rounded-xl bg-background/60 px-3.5 py-2.5"
const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

type LongTextFieldName =
  | "workCompleted"
  | "workInProgress"
  | "materials"
  | "equipment"
  | "quality"
  | "safety"
  | "welfare"
  | "delays"
  | "consultantInstructions"
  | "decisionsRequired"
  | "lookAhead"

type LongTextFieldProps = {
  idPrefix: string
  name: LongTextFieldName
  label: string
  placeholder: string
  register: UseFormRegister<SiteReportFormValues>
  error?: { message?: string }
}

function LongTextField({
  idPrefix,
  name,
  label,
  placeholder,
  register,
  error,
}: LongTextFieldProps) {
  return (
    <Field data-invalid={!!error} className="sm:col-span-2">
      <FieldLabel htmlFor={`${idPrefix}-${name}`}>{label}</FieldLabel>
      <Textarea
        id={`${idPrefix}-${name}`}
        placeholder={placeholder}
        aria-invalid={!!error}
        className={textareaClassName}
        {...register(name)}
      />
      <FieldError>{error?.message}</FieldError>
    </Field>
  )
}

type SiteReportFormFieldsProps = {
  control: Control<SiteReportFormValues>
  register: UseFormRegister<SiteReportFormValues>
  errors: FieldErrors<SiteReportFormValues>
  /** Keeps field ids unique between dialogs. */
  idPrefix: string
}

/** Every field in `SiteReportCreate`, in the order the report reads. */
export function SiteReportFormFields({
  control,
  register,
  errors,
  idPrefix,
}: SiteReportFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field data-invalid={!!errors.reportDate}>
        <FieldLabel htmlFor={`${idPrefix}-report-date`}>Report date</FieldLabel>
        <Controller
          control={control}
          name="reportDate"
          render={({ field }) => (
            <DatePicker
              id={`${idPrefix}-report-date`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              maxDate={new Date()}
              placeholder="Choose the report date"
              aria-invalid={!!errors.reportDate}
            />
          )}
        />
        <FieldError>{errors.reportDate?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.visibility}>
        <FieldLabel htmlFor={`${idPrefix}-visibility`}>Visibility</FieldLabel>
        <Controller
          control={control}
          name="visibility"
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger
                id={`${idPrefix}-visibility`}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={!!errors.visibility}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Choose who can see it" />
              </SelectTrigger>
              <SelectContent position="popper">
                {siteReportVisibilities.map((visibility) => (
                  <SelectItem key={visibility} value={visibility}>
                    {siteReportVisibilityLabels[visibility]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.visibility?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.weather}>
        <FieldLabel htmlFor={`${idPrefix}-weather`}>Weather</FieldLabel>
        <Input
          id={`${idPrefix}-weather`}
          placeholder="e.g. Sunny, 27°C, light wind"
          aria-invalid={!!errors.weather}
          className={inputClassName}
          {...register("weather")}
        />
        <FieldError>{errors.weather?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.workforceTotal}>
        <FieldLabel htmlFor={`${idPrefix}-workforce-total`}>
          Workers on site
        </FieldLabel>
        <Input
          id={`${idPrefix}-workforce-total`}
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="e.g. 24"
          aria-invalid={!!errors.workforceTotal}
          className={inputClassName}
          {...register("workforceTotal")}
        />
        <FieldError>{errors.workforceTotal?.message}</FieldError>
      </Field>

      <Field
        data-invalid={!!errors.workforceBreakdown}
        className="sm:col-span-2"
      >
        <FieldLabel htmlFor={`${idPrefix}-workforce-breakdown`}>
          Workforce breakdown
        </FieldLabel>
        <Textarea
          id={`${idPrefix}-workforce-breakdown`}
          placeholder="e.g. 8 masons, 6 carpenters, 4 steel fixers, 6 labourers"
          aria-invalid={!!errors.workforceBreakdown}
          className={textareaClassName}
          {...register("workforceBreakdown")}
        />
        <FieldError>{errors.workforceBreakdown?.message}</FieldError>
      </Field>

      <LongTextField
        idPrefix={idPrefix}
        name="workCompleted"
        label="Work completed"
        placeholder="Describe the work finished on site today."
        register={register}
        error={errors.workCompleted}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="workInProgress"
        label="Work in progress"
        placeholder="Describe the work still under way."
        register={register}
        error={errors.workInProgress}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="materials"
        label="Materials"
        placeholder="Deliveries received, materials used or shortages."
        register={register}
        error={errors.materials}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="equipment"
        label="Equipment"
        placeholder="Plant and equipment on site, including downtime."
        register={register}
        error={errors.equipment}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="quality"
        label="Quality"
        placeholder="Inspections, tests and any quality issues."
        register={register}
        error={errors.quality}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="safety"
        label="Safety"
        placeholder="Toolbox talks, incidents and safety observations."
        register={register}
        error={errors.safety}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="welfare"
        label="Welfare"
        placeholder="Welfare facilities, visitors and workforce matters."
        register={register}
        error={errors.welfare}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="delays"
        label="Delays"
        placeholder="What held work up, for how long and why."
        register={register}
        error={errors.delays}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="consultantInstructions"
        label="Consultant instructions"
        placeholder="Instructions received from the consultant."
        register={register}
        error={errors.consultantInstructions}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="decisionsRequired"
        label="Decisions required"
        placeholder="What needs a decision, and from whom."
        register={register}
        error={errors.decisionsRequired}
      />
      <LongTextField
        idPrefix={idPrefix}
        name="lookAhead"
        label="Look ahead"
        placeholder="The next few days of planned work."
        register={register}
        error={errors.lookAhead}
      />
    </div>
  )
}
