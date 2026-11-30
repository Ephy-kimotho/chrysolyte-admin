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
import { useCreateRfi, useRespondRfi, useUpdateRfi } from "@/hooks/use-rfis"
import { useDrawings } from "@/hooks/use-drawings"
import { getErrorMessage } from "@/lib/api/errors"
import { rfiResponseSchema, rfiSchema } from "@/lib/schemas/technical"
import type {
  Rfi,
  RfiFormValues,
  RfiResponseFormValues,
} from "@/lib/types/technical"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

function getDefaultValues(): DefaultValues<RfiFormValues> {
  return {
    rfiNumber: "",
    question: "",
    directedTo: "",
    drawingId: "",
  }
}

type RfiFormFieldsProps = {
  control: Control<RfiFormValues>
  register: UseFormRegister<RfiFormValues>
  errors: FieldErrors<RfiFormValues>
  idPrefix: string
  projectId: string
  /** The number is generated once and can't change. */
  variant: "create" | "update"
}

function RfiFormFields({
  control,
  register,
  errors,
  idPrefix,
  projectId,
  variant,
}: RfiFormFieldsProps) {
  const { data: drawings = [] } = useDrawings(projectId)

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      {variant === "create" && (
        <Field data-invalid={!!errors.rfiNumber} className="sm:col-span-2">
          <FieldLabel htmlFor={`${idPrefix}-number`}>
            RFI number{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Input
            id={`${idPrefix}-number`}
            autoComplete="off"
            placeholder="Leave empty to generate one"
            aria-invalid={!!errors.rfiNumber}
            className={authInputClassName}
            {...register("rfiNumber")}
          />
          <FieldDescription>
            The API numbers it RFI-&lt;project&gt;-NNN when left empty.
          </FieldDescription>
          <FieldError>{errors.rfiNumber?.message}</FieldError>
        </Field>
      )}

      <Field data-invalid={!!errors.question} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-question`}>Question</FieldLabel>
        <Textarea
          id={`${idPrefix}-question`}
          placeholder="e.g. Confirm the reinforcement lap length at the basement retaining wall."
          aria-invalid={!!errors.question}
          className="max-h-60 min-h-28 rounded-xl bg-background/60 px-3.5 py-2.5"
          {...register("question")}
        />
        <FieldError>{errors.question?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.directedTo}>
        <FieldLabel htmlFor={`${idPrefix}-directed-to`}>
          Directed to{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          control={control}
          name="directedTo"
          render={({ field }) => (
            <StaffCombobox
              id={`${idPrefix}-directed-to`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={(option) => field.onChange(option?.value ?? "")}
              onBlur={field.onBlur}
              clearable
              aria-invalid={!!errors.directedTo}
            />
          )}
        />
        <FieldError>{errors.directedTo?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.drawingId}>
        <FieldLabel htmlFor={`${idPrefix}-drawing`}>
          Drawing{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          control={control}
          name="drawingId"
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value || "none"}
              onValueChange={(value) =>
                field.onChange(value === "none" ? "" : value)
              }
            >
              <SelectTrigger
                id={`${idPrefix}-drawing`}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={!!errors.drawingId}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Not linked to a drawing" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="none">Not linked to a drawing</SelectItem>
                {drawings.map((drawing) => (
                  <SelectItem key={drawing.id} value={drawing.id}>
                    {drawing.drawingNumber} — {drawing.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.drawingId?.message}</FieldError>
      </Field>
    </div>
  )
}

export function AddRfiDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createRfi = useCreateRfi(projectId)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RfiFormValues>({
    resolver: zodResolver(rfiSchema),
    defaultValues: getDefaultValues(),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createRfi.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createRfi.reset()
    }
  }

  function onSubmit(data: RfiFormValues) {
    createRfi.mutate(data, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          RFI
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Raise an RFI
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            It starts open until someone records an answer.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createRfi.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createRfi.error,
                "We couldn't raise the RFI. Try again."
              )}
            </p>
          )}

          <RfiFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-rfi"
            projectId={projectId}
            variant="create"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createRfi.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createRfi.isPending}
              className="h-10 rounded-full px-5"
            >
              {createRfi.isPending ? "Raising…" : "Raise RFI"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UpdateRfiDialogProps = {
  rfi: Rfi
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateRfiDialog({
  rfi,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateRfiDialogProps) {
  const updateRfi = useUpdateRfi(rfi.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (updateRfi.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateRfi.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update {rfi.rfiNumber}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the question or who it is directed to.
          </DialogDescription>
        </DialogHeader>

        <UpdateRfiForm
          rfi={rfi}
          updateRfi={updateRfi}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateRfiForm({
  rfi,
  updateRfi,
  onUpdated,
}: {
  rfi: Rfi
  updateRfi: ReturnType<typeof useUpdateRfi>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RfiFormValues>({
    resolver: zodResolver(rfiSchema),
    defaultValues: {
      rfiNumber: rfi.rfiNumber,
      question: rfi.question,
      directedTo: rfi.directedTo ?? "",
      drawingId: rfi.drawingId ?? "",
    },
  })

  function onSubmit(data: RfiFormValues) {
    updateRfi.mutate({ rfi, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateRfi.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateRfi.error,
            "We couldn't save the changes. Try again."
          )}
        </p>
      )}

      <RfiFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-rfi-${rfi.id}`}
        projectId={rfi.projectId}
        variant="update"
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateRfi.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateRfi.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateRfi.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}

type RespondRfiDialogProps = {
  rfi: Rfi
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function RespondRfiDialog({
  rfi,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: RespondRfiDialogProps) {
  const respondRfi = useRespondRfi(rfi.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (respondRfi.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) respondRfi.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Respond to {rfi.rfiNumber}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            {rfi.question}
          </DialogDescription>
        </DialogHeader>

        <RespondRfiForm
          rfi={rfi}
          respondRfi={respondRfi}
          onResponded={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function RespondRfiForm({
  rfi,
  respondRfi,
  onResponded,
}: {
  rfi: Rfi
  respondRfi: ReturnType<typeof useRespondRfi>
  onResponded: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RfiResponseFormValues>({
    resolver: zodResolver(rfiResponseSchema),
    defaultValues: { response: rfi.response ?? "" },
  })

  return (
    <form
      onSubmit={handleSubmit((data) => {
        respondRfi.mutate({ rfi, data }, { onSuccess: onResponded })
      })}
      noValidate
    >
      {respondRfi.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            respondRfi.error,
            "We couldn't record the response. Try again."
          )}
        </p>
      )}

      <Field data-invalid={!!errors.response}>
        <FieldLabel htmlFor={`respond-rfi-${rfi.id}`}>Response</FieldLabel>
        <Textarea
          id={`respond-rfi-${rfi.id}`}
          placeholder="e.g. The lap length is 40 times the bar diameter, per the structural drawings."
          aria-invalid={!!errors.response}
          className="max-h-60 min-h-28 rounded-xl bg-background/60 px-3.5 py-2.5"
          {...register("response")}
        />
        <FieldError>{errors.response?.message}</FieldError>
      </Field>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={respondRfi.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={respondRfi.isPending}
          className="h-10 rounded-full px-5"
        >
          {respondRfi.isPending ? "Saving…" : "Save response"}
        </Button>
      </div>
    </form>
  )
}
