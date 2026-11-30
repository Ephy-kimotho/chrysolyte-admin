"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import { Controller, useForm, type DefaultValues } from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import { DatePicker } from "@/components/date-picker"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import { storeAddButtonClassName } from "@/components/stores/store-card"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useCreateWelfareConsumption } from "@/hooks/use-create-welfare-consumption"
import { getErrorMessage } from "@/lib/api/errors"
import { createWelfareConsumptionSchema } from "@/lib/schemas/people"
import {
  welfareConsumptionCategories,
  type CreateWelfareConsumptionFormInput,
  type CreateWelfareConsumptionFormValues,
} from "@/lib/types/people"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

function getDefaultValues(
  defaultProjectId?: string
): DefaultValues<CreateWelfareConsumptionFormInput> {
  return {
    projectId: defaultProjectId ?? "",
    logDate: format(new Date(), "yyyy-MM-dd"),
    item: "",
    workerCount: 0,
    qtyConsumed: 0,
  }
}

type AddWelfareConsumptionDialogProps = {
  /** Starts the form on the project being filtered, when there is one. */
  defaultProjectId?: string
}

export function AddWelfareConsumptionDialog({
  defaultProjectId,
}: AddWelfareConsumptionDialogProps) {
  const [open, setOpen] = useState(false)
  const createConsumption = useCreateWelfareConsumption()
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<
    CreateWelfareConsumptionFormInput,
    unknown,
    CreateWelfareConsumptionFormValues
  >({
    resolver: zodResolver(createWelfareConsumptionSchema),
    defaultValues: getDefaultValues(defaultProjectId),
  })

  // Every opening starts with a fresh form and no leftover error.
  function handleOpenChange(nextOpen: boolean) {
    if (createConsumption.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues(defaultProjectId))
      createConsumption.reset()
    }
  }

  function onSubmit(data: CreateWelfareConsumptionFormValues) {
    createConsumption.mutate(
      { data },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={storeAddButtonClassName}>
          <Plus aria-hidden="true" />
          Log consumption
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Log welfare consumption
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            What the workers on a project used on a day, e.g. food or
            toiletries.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createConsumption.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createConsumption.error,
                "We couldn't log the consumption. Try again."
              )}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.projectId} className="sm:col-span-2">
              <FieldLabel htmlFor="consumption-project">Project</FieldLabel>
              <Controller
                control={control}
                name="projectId"
                render={({ field }) => (
                  <ProjectCombobox
                    id="consumption-project"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={(option) => field.onChange(option?.value ?? "")}
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.projectId}
                  />
                )}
              />
              <FieldError>{errors.projectId?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.logDate}>
              <FieldLabel htmlFor="consumption-date">Date</FieldLabel>
              <Controller
                control={control}
                name="logDate"
                render={({ field }) => (
                  <DatePicker
                    id="consumption-date"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    maxDate={new Date()}
                    aria-invalid={!!errors.logDate}
                  />
                )}
              />
              <FieldError>{errors.logDate?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.category}>
              <FieldLabel htmlFor="consumption-category">Category</FieldLabel>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Select
                    name={field.name}
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger
                      id="consumption-category"
                      ref={field.ref}
                      onBlur={field.onBlur}
                      aria-invalid={!!errors.category}
                      className={selectTriggerClassName}
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {welfareConsumptionCategories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError>{errors.category?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.item} className="sm:col-span-2">
              <FieldLabel htmlFor="consumption-item">Item</FieldLabel>
              <Input
                id="consumption-item"
                autoComplete="off"
                placeholder="e.g. Maize flour"
                aria-invalid={!!errors.item}
                className={authInputClassName}
                {...register("item")}
              />
              <FieldError>{errors.item?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.workerCount}>
              <FieldLabel htmlFor="consumption-workers">Workers</FieldLabel>
              <Input
                id="consumption-workers"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                aria-invalid={!!errors.workerCount}
                className={authInputClassName}
                {...register("workerCount", { valueAsNumber: true })}
              />
              <FieldError>{errors.workerCount?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.qtyConsumed}>
              <FieldLabel htmlFor="consumption-qty">
                Quantity consumed
              </FieldLabel>
              <Input
                id="consumption-qty"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                aria-invalid={!!errors.qtyConsumed}
                className={authInputClassName}
                {...register("qtyConsumed", { valueAsNumber: true })}
              />
              <FieldError>{errors.qtyConsumed?.message}</FieldError>
            </Field>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createConsumption.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createConsumption.isPending}
              className="h-10 rounded-full px-5"
            >
              {createConsumption.isPending ? "Saving…" : "Log consumption"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
