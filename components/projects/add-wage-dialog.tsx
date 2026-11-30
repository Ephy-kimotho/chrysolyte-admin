"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format, startOfWeek } from "date-fns"
import { Plus } from "lucide-react"
import {
  Controller,
  useForm,
  useWatch,
  type DefaultValues,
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useCreateWage } from "@/hooks/use-create-wage"
import { useStaff } from "@/hooks/use-staff"
import { getErrorMessage } from "@/lib/api/errors"
import { createWageSchema } from "@/lib/schemas/wages"
import type {
  CreateWageFormInput,
  CreateWageFormValues,
} from "@/lib/types/wages"

// The wages week runs Sunday to Friday, so it starts on the latest Sunday.
function latestSunday() {
  return format(startOfWeek(new Date(), { weekStartsOn: 0 }), "yyyy-MM-dd")
}

function getDefaultValues(): DefaultValues<CreateWageFormInput> {
  return {
    staffId: "",
    weekStart: latestSunday(),
    daysWorked: 0,
    dailyRate: 0,
    overtime: 0,
    advance: 0,
    deductions: 0,
  }
}

export function AddWageDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createWage = useCreateWage()
  const { data: staff = [] } = useStaff({ activeOnly: false })
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CreateWageFormInput, unknown, CreateWageFormValues>({
    resolver: zodResolver(createWageSchema),
    defaultValues: getDefaultValues(),
  })
  // Keep the chosen worker's rate ready when the staff member changes.
  const staffId = useWatch({ control, name: "staffId" })
  const worker = staff.find((member) => member.id === staffId)

  // Every opening starts with a fresh form and no leftover error.
  function handleOpenChange(nextOpen: boolean) {
    if (createWage.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createWage.reset()
    }
  }

  function onSubmit(data: CreateWageFormValues) {
    createWage.mutate(
      {
        projectId,
        workerName: worker?.fullName ?? "Staff member",
        data,
      },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Wage
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Add a wage record
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            One row per worker per week. The week starts on a Sunday, and
            Saturday doesn&apos;t count as a working day.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createWage.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createWage.error,
                "We couldn't save the wage record. Try again."
              )}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.staffId} className="sm:col-span-2">
              <FieldLabel htmlFor="wage-staff">Worker</FieldLabel>
              <Controller
                control={control}
                name="staffId"
                render={({ field }) => (
                  <StaffCombobox
                    id="wage-staff"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={(option) => {
                      field.onChange(option?.value ?? "")
                      const member = staff.find(
                        (item) => item.id === option?.value
                      )
                      if (member) {
                        setValue("dailyRate", member.dailyRate, {
                          shouldValidate: true,
                        })
                      }
                    }}
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.staffId}
                  />
                )}
              />
              <FieldError>{errors.staffId?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.weekStart}>
              <FieldLabel htmlFor="wage-week">Week starting</FieldLabel>
              <Controller
                control={control}
                name="weekStart"
                render={({ field }) => (
                  <DatePicker
                    id="wage-week"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.weekStart}
                  />
                )}
              />
              <FieldError>{errors.weekStart?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.daysWorked}>
              <FieldLabel htmlFor="wage-days">Days worked</FieldLabel>
              <Input
                id="wage-days"
                type="number"
                inputMode="numeric"
                min={0}
                max={6}
                step={1}
                aria-invalid={!!errors.daysWorked}
                className={authInputClassName}
                {...register("daysWorked", { valueAsNumber: true })}
              />
              <FieldError>{errors.daysWorked?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.dailyRate}>
              <FieldLabel htmlFor="wage-daily-rate">
                Daily rate (KES)
              </FieldLabel>
              <Input
                id="wage-daily-rate"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                aria-invalid={!!errors.dailyRate}
                className={authInputClassName}
                {...register("dailyRate", { valueAsNumber: true })}
              />
              <FieldError>{errors.dailyRate?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.overtime}>
              <FieldLabel htmlFor="wage-overtime">
                Overtime (KES){" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                id="wage-overtime"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                aria-invalid={!!errors.overtime}
                className={authInputClassName}
                {...register("overtime", { valueAsNumber: true })}
              />
              <FieldError>{errors.overtime?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.advance}>
              <FieldLabel htmlFor="wage-advance">
                Advance (KES){" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                id="wage-advance"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                aria-invalid={!!errors.advance}
                className={authInputClassName}
                {...register("advance", { valueAsNumber: true })}
              />
              <FieldError>{errors.advance?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.deductions}>
              <FieldLabel htmlFor="wage-deductions">
                Deductions (KES){" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                id="wage-deductions"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                aria-invalid={!!errors.deductions}
                className={authInputClassName}
                {...register("deductions", { valueAsNumber: true })}
              />
              <FieldError>{errors.deductions?.message}</FieldError>
            </Field>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createWage.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createWage.isPending}
              className="h-10 rounded-full px-5"
            >
              {createWage.isPending ? "Saving…" : "Save wage record"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
