"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import { useForm, type DefaultValues } from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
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
import { Textarea } from "@/components/ui/textarea"
import { useCreateKpi } from "@/hooks/use-create-kpi"
import { getErrorMessage } from "@/lib/api/errors"
import { createKpiSchema } from "@/lib/schemas/people"
import type {
  CreateKpiFormInput,
  CreateKpiFormValues,
} from "@/lib/types/people"

const scoreFields = [
  { name: "attendanceScore", label: "Attendance" },
  { name: "productivity", label: "Productivity" },
  { name: "quality", label: "Quality" },
  { name: "timeliness", label: "Timeliness" },
  { name: "reliability", label: "Reliability" },
  { name: "safetyCompliance", label: "Safety compliance" },
  { name: "teamwork", label: "Teamwork" },
  { name: "initiative", label: "Initiative" },
  { name: "clientConduct", label: "Client conduct" },
] as const

const textareaClassName =
  "max-h-48 min-h-24 rounded-xl bg-background/60 px-3.5 py-2.5"

function getDefaultValues(): DefaultValues<CreateKpiFormInput> {
  return {
    period: format(new Date(), "yyyy-MM"),
    attendanceScore: 0,
    productivity: 0,
    quality: 0,
    timeliness: 0,
    reliability: 0,
    safetyCompliance: 0,
    teamwork: 0,
    initiative: 0,
    clientConduct: 0,
    notes: "",
  }
}

type AddKpiDialogProps = {
  staffId: string
  /** Whose review this is, for the dialog's description. */
  staffName: string
}

export function AddKpiDialog({ staffId, staffName }: AddKpiDialogProps) {
  const [open, setOpen] = useState(false)
  const createKpi = useCreateKpi()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateKpiFormInput, unknown, CreateKpiFormValues>({
    resolver: zodResolver(createKpiSchema),
    defaultValues: getDefaultValues(),
  })

  // Every opening starts with a fresh form and no leftover error.
  function handleOpenChange(nextOpen: boolean) {
    if (createKpi.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createKpi.reset()
    }
  }

  function onSubmit(data: CreateKpiFormValues) {
    createKpi.mutate(
      { staffId, staffName, data },
      { onSuccess: () => handleOpenChange(false) }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-9 rounded-full px-3.5">
          <Plus aria-hidden="true" />
          KPI review
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Record a KPI review
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Score {staffName} out of 100 on each measure. The composite is their
            average. Saving the same period again updates that review.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createKpi.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createKpi.error,
                "We couldn't save the KPI review. Try again."
              )}
            </p>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field data-invalid={!!errors.period} className="sm:col-span-2">
              <FieldLabel htmlFor="kpi-period">Period</FieldLabel>
              <Input
                id="kpi-period"
                type="month"
                aria-invalid={!!errors.period}
                className={authInputClassName}
                {...register("period")}
              />
              <FieldError>{errors.period?.message}</FieldError>
            </Field>

            {scoreFields.map((score) => (
              <Field key={score.name} data-invalid={!!errors[score.name]}>
                <FieldLabel htmlFor={`kpi-${score.name}`}>
                  {score.label}
                </FieldLabel>
                <Input
                  id={`kpi-${score.name}`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100}
                  step={1}
                  aria-invalid={!!errors[score.name]}
                  className={authInputClassName}
                  {...register(score.name, { valueAsNumber: true })}
                />
                <FieldError>{errors[score.name]?.message}</FieldError>
              </Field>
            ))}

            <Field data-invalid={!!errors.notes} className="sm:col-span-2">
              <FieldLabel htmlFor="kpi-notes">
                Notes{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </FieldLabel>
              <Textarea
                id="kpi-notes"
                placeholder="Anything worth remembering about this review"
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
                disabled={createKpi.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createKpi.isPending}
              className="h-10 rounded-full px-5"
            >
              {createKpi.isPending ? "Saving…" : "Save KPI review"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
