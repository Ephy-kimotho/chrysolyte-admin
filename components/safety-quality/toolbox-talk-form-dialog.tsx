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
import { StaffMultiSelect } from "@/components/safety-quality/staff-multi-select"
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
  useCreateToolboxTalk,
  useUpdateToolboxTalk,
} from "@/hooks/use-toolbox-talks"
import { getErrorMessage } from "@/lib/api/errors"
import { toolboxTalkSchema } from "@/lib/schemas/safety-quality"
import type {
  ToolboxTalk,
  ToolboxTalkFormValues,
} from "@/lib/types/safety-quality"

function getDefaultValues(): DefaultValues<ToolboxTalkFormValues> {
  return {
    talkDate: format(new Date(), "yyyy-MM-dd"),
    topic: "",
    attendeeIds: [],
    signOffUrl: "",
  }
}

type ToolboxTalkFormFieldsProps = {
  control: Control<ToolboxTalkFormValues>
  register: UseFormRegister<ToolboxTalkFormValues>
  errors: FieldErrors<ToolboxTalkFormValues>
  idPrefix: string
}

function ToolboxTalkFormFields({
  control,
  register,
  errors,
  idPrefix,
}: ToolboxTalkFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <Field data-invalid={!!errors.talkDate}>
        <FieldLabel htmlFor={`${idPrefix}-date`}>Talk date</FieldLabel>
        <Controller
          control={control}
          name="talkDate"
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
              aria-invalid={!!errors.talkDate}
            />
          )}
        />
        <FieldError>{errors.talkDate?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.topic}>
        <FieldLabel htmlFor={`${idPrefix}-topic`}>Topic</FieldLabel>
        <Input
          id={`${idPrefix}-topic`}
          autoComplete="off"
          placeholder="e.g. Working at height"
          aria-invalid={!!errors.topic}
          className={authInputClassName}
          {...register("topic")}
        />
        <FieldError>{errors.topic?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.attendeeIds} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-attendees`}>
          Attendees{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Controller
          control={control}
          name="attendeeIds"
          render={({ field }) => (
            <StaffMultiSelect
              id={`${idPrefix}-attendees`}
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={!!errors.attendeeIds}
            />
          )}
        />
        <FieldError>{errors.attendeeIds?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.signOffUrl} className="sm:col-span-2">
        <FieldLabel htmlFor={`${idPrefix}-sign-off`}>
          Sign-off sheet URL{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </FieldLabel>
        <Input
          id={`${idPrefix}-sign-off`}
          autoComplete="off"
          placeholder="https://…"
          aria-invalid={!!errors.signOffUrl}
          className={authInputClassName}
          {...register("signOffUrl")}
        />
        <FieldError>{errors.signOffUrl?.message}</FieldError>
      </Field>
    </div>
  )
}

export function AddToolboxTalkDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false)
  const createTalk = useCreateToolboxTalk(projectId)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ToolboxTalkFormValues>({
    resolver: zodResolver(toolboxTalkSchema),
    defaultValues: getDefaultValues(),
  })

  function handleOpenChange(nextOpen: boolean) {
    if (createTalk.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset(getDefaultValues())
      createTalk.reset()
    }
  }

  function onSubmit(data: ToolboxTalkFormValues) {
    createTalk.mutate(data, { onSuccess: () => handleOpenChange(false) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={tableCardActionClassName}>
          <Plus aria-hidden="true" />
          Toolbox talk
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Record a toolbox talk
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Log the topic, date and everyone who attended.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {createTalk.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                createTalk.error,
                "We couldn't record the toolbox talk. Try again."
              )}
            </p>
          )}

          <ToolboxTalkFormFields
            control={control}
            register={register}
            errors={errors}
            idPrefix="add-talk"
          />

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={createTalk.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={createTalk.isPending}
              className="h-10 rounded-full px-5"
            >
              {createTalk.isPending ? "Recording…" : "Record talk"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type UpdateToolboxTalkDialogProps = {
  talk: ToolboxTalk
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

export function UpdateToolboxTalkDialog({
  talk,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: UpdateToolboxTalkDialogProps) {
  const updateTalk = useUpdateToolboxTalk(talk.projectId)

  function handleOpenChange(nextOpen: boolean) {
    if (updateTalk.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) updateTalk.reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Update toolbox talk
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Change the details on record for {talk.topic}.
          </DialogDescription>
        </DialogHeader>

        <UpdateToolboxTalkForm
          talk={talk}
          updateTalk={updateTalk}
          onUpdated={() => handleOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UpdateToolboxTalkForm({
  talk,
  updateTalk,
  onUpdated,
}: {
  talk: ToolboxTalk
  updateTalk: ReturnType<typeof useUpdateToolboxTalk>
  onUpdated: () => void
}) {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ToolboxTalkFormValues>({
    resolver: zodResolver(toolboxTalkSchema),
    defaultValues: {
      talkDate: talk.talkDate,
      topic: talk.topic,
      attendeeIds: talk.attendeeIds,
      signOffUrl: talk.signOffUrl ?? "",
    },
  })

  function onSubmit(data: ToolboxTalkFormValues) {
    updateTalk.mutate({ talk, data }, { onSuccess: onUpdated })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {updateTalk.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            updateTalk.error,
            "We couldn't save the changes. Try again."
          )}
        </p>
      )}

      <ToolboxTalkFormFields
        control={control}
        register={register}
        errors={errors}
        idPrefix={`update-talk-${talk.id}`}
      />

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            disabled={updateTalk.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={updateTalk.isPending}
          className="h-10 rounded-full px-5"
        >
          {updateTalk.isPending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
