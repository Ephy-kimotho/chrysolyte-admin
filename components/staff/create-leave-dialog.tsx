"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import { Controller, useForm, type DefaultValues } from "react-hook-form"

import { DatePicker } from "@/components/date-picker"
import { StaffCombobox } from "@/components/projects/staff-combobox"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useCreateLeave } from "@/hooks/use-create-leave"
import { useStaff } from "@/hooks/use-staff"
import { getErrorMessage } from "@/lib/api/errors"
import { createLeaveSchema } from "@/lib/schemas/people"
import { leaveTypes, type CreateLeaveFormValues } from "@/lib/types/people"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

const textareaClassName =
  "max-h-48 min-h-24 rounded-xl bg-background/60 px-3.5 py-2.5"

function getDefaultValues(): DefaultValues<CreateLeaveFormValues> {
  const today = format(new Date(), "yyyy-MM-dd")
  return {
    staffId: "",
    fromDate: today,
    toDate: today,
    reason: "",
  }
}

export function CreateLeaveDialog() {
  const [open, setOpen] = useState(false)
  const createLeave = useCreateLeave()
  const { data: staff = [] } = useStaff({ activeOnly: false })
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateLeaveFormValues>({
    resolver: zodResolver(createLeaveSchema),
    defaultValues: getDefaultValues(),
  })

  // Every opening starts with a fresh form and no leftover error.
  function handleOpenChange(nextOpen: boolean) {
    if (createLeave.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createLeave.reset()
    }
  }

  function onSubmit(data: CreateLeaveFormValues) {
    const staffName =
      staff.find((member) => member.id === data.staffId)?.fullName ??
      "Staff member"
    createLeave.mutate(
      { data, staffName },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-9 rounded-full px-3.5">
          <Plus aria-hidden="true" />
          Request leave
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Request leave
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            The request starts as Pending. An approver can approve it with its
            ID once it&apos;s submitted.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createLeave.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createLeave.error,
                "We couldn't submit the leave request. Try again."
              )}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.staffId} className="sm:col-span-2">
              <FieldLabel htmlFor="leave-staff">Staff member</FieldLabel>
              <Controller
                control={control}
                name="staffId"
                render={({ field }) => (
                  <StaffCombobox
                    id="leave-staff"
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

            <Field data-invalid={!!errors.type}>
              <FieldLabel htmlFor="leave-type">Leave type</FieldLabel>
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
                      id="leave-type"
                      ref={field.ref}
                      onBlur={field.onBlur}
                      aria-invalid={!!errors.type}
                      className={selectTriggerClassName}
                    >
                      <SelectValue placeholder="Choose the leave type" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {leaveTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError>{errors.type?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.fromDate}>
              <FieldLabel htmlFor="leave-from">From</FieldLabel>
              <Controller
                control={control}
                name="fromDate"
                render={({ field }) => (
                  <DatePicker
                    id="leave-from"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.fromDate}
                  />
                )}
              />
              <FieldError>{errors.fromDate?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.toDate}>
              <FieldLabel htmlFor="leave-to">To</FieldLabel>
              <Controller
                control={control}
                name="toDate"
                render={({ field }) => (
                  <DatePicker
                    id="leave-to"
                    ref={field.ref}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={!!errors.toDate}
                  />
                )}
              />
              <FieldError>{errors.toDate?.message}</FieldError>
            </Field>

            <Field data-invalid={!!errors.reason} className="sm:col-span-2">
              <FieldLabel htmlFor="leave-reason">
                Reason{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                id="leave-reason"
                placeholder="Why the leave is needed"
                aria-invalid={!!errors.reason}
                className={textareaClassName}
                {...register("reason")}
              />
              <FieldError>{errors.reason?.message}</FieldError>
            </Field>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createLeave.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createLeave.isPending}
              className="h-10 rounded-full px-5"
            >
              {createLeave.isPending ? "Submitting…" : "Submit request"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
