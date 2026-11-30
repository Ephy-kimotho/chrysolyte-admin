"use client"

import { useState } from "react"
import { Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useResetUserPassword } from "@/hooks/use-reset-user-password"

export function ResetPasswordDialog({
  userId,
  name,
  open,
  onOpenChange,
}: {
  userId: string
  name: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const reset = useResetUserPassword()
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")

  const mismatch = password !== confirm
  const invalid = password.length < 8 || mismatch

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (invalid) return
    reset.mutate(
      { userId, password },
      {
        onSuccess: () => {
          setPassword("")
          setConfirm("")
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 p-0">
        <DialogHeader className="gap-1 border-b px-6 py-5">
          <DialogTitle>Reset password · {name}</DialogTitle>
          <DialogDescription>
            Set a temporary password. The user must change it on next sign-in.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate>
          <div className="grid gap-4 px-6 py-5">
            <Field>
              <FieldLabel htmlFor="reset-password">New password</FieldLabel>
              <Input
                id="reset-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="reset-password-confirm">
                Confirm password
              </FieldLabel>
              <Input
                id="reset-password-confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
              <FieldError>
                {mismatch ? "Passwords do not match." : null}
              </FieldError>
            </Field>
          </div>
          <DialogFooter className="border-t px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-xl px-5"
              onClick={() => onOpenChange(false)}
              disabled={reset.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 rounded-xl px-5"
              disabled={reset.isPending || invalid}
            >
              {reset.isPending && <Loader2Icon className="animate-spin" />}
              Reset password
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
