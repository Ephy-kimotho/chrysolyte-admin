"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check } from "lucide-react"
import { useForm } from "react-hook-form"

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
import { useApproveLeave } from "@/hooks/use-approve-leave"
import { getErrorMessage } from "@/lib/api/errors"
import { approveLeaveSchema } from "@/lib/schemas/people"
import type { ApproveLeaveFormValues } from "@/lib/types/people"

export function ApproveLeaveDialog() {
  const [open, setOpen] = useState(false)
  const approveLeave = useApproveLeave()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ApproveLeaveFormValues>({
    resolver: zodResolver(approveLeaveSchema),
    defaultValues: { leaveId: "" },
  })

  // Every opening starts empty, with no leftover error.
  function handleOpenChange(nextOpen: boolean) {
    if (approveLeave.isPending) return
    setOpen(nextOpen)
    if (nextOpen) {
      reset({ leaveId: "" })
      approveLeave.reset()
    }
  }

  function onSubmit(data: ApproveLeaveFormValues) {
    approveLeave.mutate(
      { leaveId: data.leaveId },
      {
        onSuccess: () => {
          setOpen(false)
          reset({ leaveId: "" })
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-9 rounded-full px-3.5">
          <Check aria-hidden="true" />
          Approve by ID
        </Button>
      </DialogTrigger>

      <DialogContent className="gap-6 rounded-2xl p-5 sm:p-6">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Approve a leave request
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            The people service doesn&apos;t list leave requests yet. Paste the
            ID from the request to approve it.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          {approveLeave.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
            >
              {getErrorMessage(
                approveLeave.error,
                "We couldn't approve the leave request. Check the ID and try again."
              )}
            </p>
          )}

          <Field data-invalid={!!errors.leaveId}>
            <FieldLabel htmlFor="leave-id">Leave request ID</FieldLabel>
            <Input
              id="leave-id"
              autoComplete="off"
              spellCheck={false}
              placeholder="e.g. 3f0c8a8e-…"
              aria-invalid={!!errors.leaveId}
              className={authInputClassName}
              {...register("leaveId")}
            />
            <FieldError>{errors.leaveId?.message}</FieldError>
          </Field>

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={approveLeave.isPending}
                className="h-10 rounded-full px-5"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={approveLeave.isPending}
              className="h-10 rounded-full px-5"
            >
              {approveLeave.isPending ? "Approving…" : "Approve leave"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
