"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import { Controller, useForm, type DefaultValues } from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import { DatePicker } from "@/components/date-picker"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import { StaffCombobox } from "@/components/projects/staff-combobox"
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
import { Textarea } from "@/components/ui/textarea"
import { useCreateWelfareIssuance } from "@/hooks/use-create-welfare-issuance"
import { useStaff } from "@/hooks/use-staff"
import { getErrorMessage } from "@/lib/api/errors"
import { createWelfareIssuanceSchema } from "@/lib/schemas/people"
import {
  welfareIssuanceCategories,
  type CreateWelfareIssuanceFormInput,
  type CreateWelfareIssuanceFormValues,
} from "@/lib/types/people"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

const textareaClassName =
  "max-h-48 min-h-24 rounded-xl bg-background/60 px-3.5 py-2.5"

function getDefaultValues(
  defaultProjectId?: string
): DefaultValues<CreateWelfareIssuanceFormInput> {
  return {
    staffId: "",
    projectId: defaultProjectId ?? "",
    item: "",
    qtyIssued: 1,
    issuedDate: format(new Date(), "yyyy-MM-dd"),
    condition: "",
    notes: "",
  }
}

type AddWelfareIssuanceDialogProps = {
  /** Starts the form on the project being filtered, when there is one. */
  defaultProjectId?: string
}

export function AddWelfareIssuanceDialog({
  defaultProjectId,
}: AddWelfareIssuanceDialogProps) {
  const [open, setOpen] = useState(false)
  const createIssuance = useCreateWelfareIssuance()
  const { data: staff = [] } = useStaff({ activeOnly: false })
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<
    CreateWelfareIssuanceFormInput,
    unknown,
    CreateWelfareIssuanceFormValues
  >({
    resolver: zodResolver(createWelfareIssuanceSchema),
    defaultValues: getDefaultValues(defaultProjectId),
  })

  // Every opening starts with a fresh form and no leftover error.
  function handleOpenChange(nextOpen: boolean) {
    if (createIssuance.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues(defaultProjectId))
      createIssuance.reset()
    }
  }

  function onSubmit(data: CreateWelfareIssuanceFormValues) {
    const staffName =
      staff.find((member) => member.id === data.staffId)?.fullName ??
      "Staff member"
    createIssuance.mutate(
      { data, staffName },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={storeAddButtonClassName}>
          <Plus aria-hidden="true" />
          Issue item
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Issue a welfare item
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Records an item handed to a staff member. Bedding comes back; food
            and toiletries usually don&apos;t.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createIssuance.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createIssuance.error,
                "We couldn't issue the welfare item. Try again."
              )}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.staffId} className="sm:col-span-2">
              <FieldLabel htmlFor="issuance-staff">Staff member</FieldLabel>
              <Controller
                control={control}
                name="staffId"
                render={({ field }) => (
                  <StaffCombobox
                    id="issuance-staff"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={(option) => field.onChange(option?.value ?? "")}
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.staffId}
                  />
                )}
              />
              <FieldError>{errors.staffId?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.projectId}>
              <FieldLabel htmlFor="issuance-project">Project</FieldLabel>
              <Controller
                control={control}
                name="projectId"
                render={({ field }) => (
                  <ProjectCombobox
                    id="issuance-project"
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

            <Field data-invalid={!!errors.category}>
              <FieldLabel htmlFor="issuance-category">Category</FieldLabel>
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
                      id="issuance-category"
                      ref={field.ref}
                      onBlur={field.onBlur}
                      aria-invalid={!!errors.category}
                      className={selectTriggerClassName}
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {welfareIssuanceCategories.map((category) => (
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
              <FieldLabel htmlFor="issuance-item">Item</FieldLabel>
              <Input
                id="issuance-item"
                autoComplete="off"
                placeholder="e.g. Blanket"
                aria-invalid={!!errors.item}
                className={authInputClassName}
                {...register("item")}
              />
              <FieldError>{errors.item?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.qtyIssued}>
              <FieldLabel htmlFor="issuance-qty">Quantity</FieldLabel>
              <Input
                id="issuance-qty"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                aria-invalid={!!errors.qtyIssued}
                className={authInputClassName}
                {...register("qtyIssued", { valueAsNumber: true })}
              />
              <FieldError>{errors.qtyIssued?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.issuedDate}>
              <FieldLabel htmlFor="issuance-date">Issued on</FieldLabel>
              <Controller
                control={control}
                name="issuedDate"
                render={({ field }) => (
                  <DatePicker
                    id="issuance-date"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    maxDate={new Date()}
                    aria-invalid={!!errors.issuedDate}
                  />
                )}
              />
              <FieldError>{errors.issuedDate?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.condition} className="sm:col-span-2">
              <FieldLabel htmlFor="issuance-condition">
                Condition{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Input
                id="issuance-condition"
                autoComplete="off"
                placeholder="e.g. New"
                aria-invalid={!!errors.condition}
                className={authInputClassName}
                {...register("condition")}
              />
              <FieldError>{errors.condition?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.notes} className="sm:col-span-2">
              <FieldLabel htmlFor="issuance-notes">
                Notes{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                id="issuance-notes"
                placeholder="Anything worth remembering about this issue"
                aria-invalid={!!errors.notes}
                className={textareaClassName}
                {...register("notes")}
              />
              <FieldError>{errors.notes?.message}</FieldError>
            </Field>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createIssuance.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createIssuance.isPending}
              className="h-10 rounded-full px-5"
            >
              {createIssuance.isPending ? "Issuing…" : "Issue item"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
