"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import {
  Controller,
  useForm,
  type DefaultValues,
  type FieldErrors,
  type Control,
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
import { useCreateDrawing } from "@/hooks/use-drawings"
import { useUpdateDrawing } from "@/hooks/use-drawings"
import { getErrorMessage } from "@/lib/api/errors"
import { drawingSchema } from "@/lib/schemas/technical"
import {
  drawingDisciplines,
  drawingStatuses,
  newDrawingStatus,
  sheetSizes,
  type Drawing,
  type DrawingDiscipline,
  type DrawingFormValues,
  type DrawingStatus,
} from "@/lib/types/technical"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

function getDefaultValues(): DefaultValues<DrawingFormValues> {
  return {
    drawingNumber: "",
    title: "",
    scale: "",
    sheetSize: "",
    currentRevision: "",
    status: newDrawingStatus,
  }
}

/** Undefined when the API sends a value the select doesn't offer. */
function toKnown<T extends string>(known: readonly T[], value: string) {
  return known.includes(value as T) ? (value as T) : undefined
}

type DrawingFormFieldsProps = {
  control: Control<DrawingFormValues>
  register: UseFormRegister<DrawingFormValues>
  errors: FieldErrors<DrawingFormValues>
  idPrefix: string
  /** The drawing number can't change once it exists. */
  variant: "create" | "update"
}

function DrawingFormFields({
  control,
  register,
  errors,
  idPrefix,
  variant,
}: DrawingFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field data-invalid={!!errors.drawingNumber}>
        <FieldLabel htmlFor={`${idPrefix}-number`}>
          Drawing number
        </FieldLabel>
        <Input
          id={`${idPrefix}-number`}
          autoComplete="off"
          placeholder="e.g. A-101"
          disabled={variant === "update"}
          aria-invalid={!!errors.drawingNumber}
          className={authInputClassName}
          {...register("drawingNumber")}
        />
        <FieldError>{errors.drawingNumber?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.title}>
        <FieldLabel htmlFor={`${idPrefix}-title`}>Title</FieldLabel>
        <Input
          id={`${idPrefix}-title`}
          autoComplete="off"
          placeholder="e.g. Ground floor plan"
          aria-invalid={!!errors.title}
          className={authInputClassName}
          {...register("title")}
        />
        <FieldError>{errors.title?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.discipline}>
        <FieldLabel htmlFor={`${idPrefix}-discipline`}>Discipline</FieldLabel>
        <Controller
          control={control}
          name="discipline"
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value ?? ""}
              onValueChange={field.onChange}
            >
              <SelectTrigger
                id={`${idPrefix}-discipline`}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={!!errors.discipline}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Choose the discipline" />
              </SelectTrigger>
              <SelectContent position="popper">
                {drawingDisciplines.map((discipline) => (
                  <SelectItem key={discipline} value={discipline}>
                    {discipline}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.discipline?.message}</FieldError>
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
                {drawingStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status === "InProgress"
                      ? "In progress"
                      : status === "IssuedForConstruction"
                        ? "Issued for construction"
                        : status === "AsBuilt"
                          ? "As built"
                          : status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.status?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.scale}>
        <FieldLabel htmlFor={`${idPrefix}-scale`}>
          Scale{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-scale`}
          autoComplete="off"
          placeholder="e.g. 1:100"
          aria-invalid={!!errors.scale}
          className={authInputClassName}
          {...register("scale")}
        />
        <FieldError>{errors.scale?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.sheetSize}>
        <FieldLabel htmlFor={`${idPrefix}-sheet`}>Sheet size</FieldLabel>
        <Controller
          control={control}
          name="sheetSize"
          render={({ field }) => (
            <Select
              name={field.name}
              // "none" shows the placeholder; the form stores "".
              value={field.value || "none"}
              onValueChange={(value) =>
                field.onChange(value === "none" ? "" : value)
              }
            >
              <SelectTrigger
                id={`${idPrefix}-sheet`}
                ref={field.ref}
                onBlur={field.onBlur}
                aria-invalid={!!errors.sheetSize}
                className={selectTriggerClassName}
              >
                <SelectValue placeholder="Not set" />
              </SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="none">Not set</SelectItem>
                {sheetSizes.map((size) => (
                  <SelectItem key={size} value={size}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError>{errors.sheetSize?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.currentRevision}>
        <FieldLabel htmlFor={`${idPrefix}-revision`}>
          Current revision{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-revision`}
          autoComplete="off"
          placeholder="e.g. P01"
          aria-invalid={!!errors.currentRevision}
          className={authInputClassName}
          {...register("currentRevision")}
        />
        <FieldError>{errors.currentRevision?.message}</FieldError>
      </Field>
    </div>
  )
}

export function AddDrawingDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createDrawing = useCreateDrawing(projectId)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DrawingFormValues>({
    resolver: zodResolver(drawingSchema),
    defaultValues: getDefaultValues(),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createDrawing.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createDrawing.reset()
    }
  }

  function onSubmit(data: DrawingFormValues) {
    createDrawing.mutate(data, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Drawing
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Add a drawing
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Register the drawing now; revisions can be issued from its row.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createDrawing.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createDrawing.error,
                "We couldn't add the drawing. Try again."
              )}
            </p>
          )}

          <DrawingFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-drawing"
            variant="create"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createDrawing.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createDrawing.isPending}
              className="h-10 rounded-full px-5"
            >
              {createDrawing.isPending ? "Adding…" : "Add drawing"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UpdateDrawingDialogProps = {
  drawing: Drawing
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateDrawingDialog({
  drawing,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateDrawingDialogProps) {
  const updateDrawing = useUpdateDrawing(drawing.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (updateDrawing.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateDrawing.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update drawing
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the details on record for {drawing.drawingNumber}.
          </DialogDescription>
        </DialogHeader>

        <UpdateDrawingForm
          drawing={drawing}
          updateDrawing={updateDrawing}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateDrawingForm({
  drawing,
  updateDrawing,
  onUpdated,
}: {
  drawing: Drawing
  updateDrawing: ReturnType<typeof useUpdateDrawing>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DrawingFormValues>({
    resolver: zodResolver(drawingSchema),
    defaultValues: {
      drawingNumber: drawing.drawingNumber,
      title: drawing.title,
      discipline: toKnown<DrawingDiscipline>(
        drawingDisciplines,
        drawing.discipline
      ),
      scale: drawing.scale ?? "",
      sheetSize: drawing.sheetSize ?? "",
      currentRevision: drawing.currentRevision ?? "",
      status:
        toKnown<DrawingStatus>(drawingStatuses, drawing.status) ??
        newDrawingStatus,
    },
  })

  function onSubmit(data: DrawingFormValues) {
    updateDrawing.mutate({ drawing, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateDrawing.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateDrawing.error,
            "We couldn't save the changes. Try again."
          )}
        </p>
      )}

      <DrawingFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-drawing-${drawing.id}`}
        variant="update"
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateDrawing.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateDrawing.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateDrawing.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
