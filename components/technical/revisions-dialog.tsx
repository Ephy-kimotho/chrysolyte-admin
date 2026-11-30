"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Trash2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { Controller } from "react-hook-form"

import { authInputClassName } from "@/components/auth/styles"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { LoadError } from "@/components/load-error"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import {
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import {
  useCreateRevision,
  useDeleteRevision,
  useRevisions,
} from "@/hooks/use-drawings"
import { getErrorMessage } from "@/lib/api/errors"
import { formatShortDateTime } from "@/lib/format"
import { revisionSchema } from "@/lib/schemas/technical"
import {
  revisionPurposes,
  type Drawing,
  type Revision,
  type RevisionFormValues,
} from "@/lib/types/technical"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

const defaultValues: RevisionFormValues = {
  revisionCode: "",
  description: "",
  fileUrl: "",
  purpose: "ForApproval",
}

type RevisionsDialogProps = {
  drawing: Drawing
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

/** A drawing's revision history, with the form to issue and remove revisions. */
export function RevisionsDialog({
  drawing,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: RevisionsDialogProps) {
  const revisionsQuery = useRevisions(drawing.id, open)
  const revisions = revisionsQuery.data ?? []
  const [revisionToDelete, setRevisionToDelete] = useState<Revision | null>(
    null
  )
  const deleteRevision = useDeleteRevision(drawing)

  function handleOpenChange(nextOpen: boolean) {
    if (deleteRevision.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) {
      setRevisionToDelete(null)
      deleteRevision.reset()
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          onCloseAutoFocus={onCloseAutoFocus}
          className="gap-6 rounded-2xl p-5 sm:max-w-3xl sm:p-6"
        >
          <DialogHeader className="pr-8">
            <DialogTitle className="text-lg font-bold text-heading">
              Revisions for {drawing.drawingNumber}
            </DialogTitle>
            <DialogDescription className="leading-relaxed">
              Issuing a revision advances the drawing&apos;s current revision
              and status.
            </DialogDescription>
          </DialogHeader>

          <IssueRevisionForm drawing={drawing} />

          <section aria-labelledby="revision-history-heading" className="flex flex-col gap-3">
            <h3
              id="revision-history-heading"
              className="text-sm font-semibold text-heading"
            >
              Revision history
            </h3>

            {revisionsQuery.isError ? (
              <LoadError
                error={revisionsQuery.error}
                fallback="We couldn't load the revisions."
                onRetry={() => revisionsQuery.refetch()}
                isRetrying={revisionsQuery.isFetching}
              />
            ) : (
              <div className="overflow-x-auto">
                <Table className="min-w-[38rem]">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className={tableHeadClassName}>Code</TableHead>
                      <TableHead className={tableHeadClassName}>
                        Purpose
                      </TableHead>
                      <TableHead className={tableHeadClassName}>
                        Description
                      </TableHead>
                      <TableHead className={tableHeadClassName}>
                        Issued
                      </TableHead>
                      <TableHead className={`${tableHeadClassName} w-12`}>
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="[&_tr:last-child]:border-b">
                    {revisionsQuery.isPending ? (
                      [0, 1].map((row) => (
                        <TableRow key={row} className="hover:bg-transparent">
                          {[0, 1, 2, 3, 4].map((cell) => (
                            <TableCell key={cell} className={tableCellClassName}>
                              <Skeleton className="h-4 w-20" />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : revisions.length === 0 ? (
                      <TableRow className="hover:bg-transparent">
                        <TableCell
                          colSpan={5}
                          className="px-2.5 py-8 text-center text-muted-foreground"
                        >
                          No revisions issued yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      revisions.map((revision) => (
                        <TableRow key={revision.id}>
                          <TableCell
                            className={`${tableCellClassName} font-semibold`}
                          >
                            {revision.revisionCode}
                          </TableCell>
                          <TableCell className={tableCellClassName}>
                            {revision.purpose}
                          </TableCell>
                          <TableCell
                            className={`${tableCellClassName} min-w-48`}
                          >
                            {revision.description ?? "—"}
                          </TableCell>
                          <TableCell
                            className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                          >
                            {formatShortDateTime(revision.issuedAt)}
                          </TableCell>
                          <TableCell
                            className={`${tableCellClassName} py-2 text-right`}
                          >
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Delete revision ${revision.revisionCode}`}
                              className="rounded-full text-muted-foreground hover:text-destructive"
                              onClick={() => setRevisionToDelete(revision)}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!revisionToDelete}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !deleteRevision.isPending) {
            setRevisionToDelete(null)
            deleteRevision.reset()
          }
        }}
        title="Delete this revision?"
        description={
          revisionToDelete
            ? `Revision ${revisionToDelete.revisionCode} will be removed from ${drawing.drawingNumber}'s history. You can't undo this.`
            : ""
        }
        confirmLabel="Delete revision"
        pendingLabel="Deleting…"
        isPending={deleteRevision.isPending}
        error={deleteRevision.error}
        errorFallback="We couldn't delete the revision. Try again."
        destructive
        onConfirm={() => {
          if (!revisionToDelete) return
          deleteRevision.mutate(revisionToDelete, {
            onSuccess: () => setRevisionToDelete(null),
          })
        }}
      />
    </>
  )
}

function IssueRevisionForm({ drawing }: { drawing: Drawing }) {
  const createRevision = useCreateRevision(drawing)
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RevisionFormValues>({
    resolver: zodResolver(revisionSchema),
    defaultValues,
  })

  function onSubmit(data: RevisionFormValues) {
    createRevision.mutate(
      { data },
      { onSuccess: () => reset(defaultValues) }
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-xl border border-border bg-muted/30 p-4"
    >
      <p className="mb-4 text-sm font-semibold text-heading">
        Issue a revision
      </p>

      {createRevision.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            createRevision.error,
            "We couldn't issue the revision. Try again."
          )}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.revisionCode}>
          <FieldLabel htmlFor={`revision-code-${drawing.id}`}>
            Revision code
          </FieldLabel>
          <Input
            id={`revision-code-${drawing.id}`}
            autoComplete="off"
            placeholder="e.g. C01"
            aria-invalid={!!errors.revisionCode}
            className={authInputClassName}
            {...register("revisionCode")}
          />
          <FieldError>{errors.revisionCode?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.purpose}>
          <FieldLabel htmlFor={`revision-purpose-${drawing.id}`}>
            Purpose
          </FieldLabel>
          <Controller
            control={control}
            name="purpose"
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value ?? ""}
                onValueChange={field.onChange}
              >
                <SelectTrigger
                  id={`revision-purpose-${drawing.id}`}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  aria-invalid={!!errors.purpose}
                  className={selectTriggerClassName}
                >
                  <SelectValue placeholder="Choose the purpose" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {revisionPurposes.map((purpose) => (
                    <SelectItem key={purpose} value={purpose}>
                      {purpose === "ForApproval"
                        ? "For approval"
                        : purpose === "ForConstruction"
                          ? "For construction"
                          : purpose === "AsBuilt"
                            ? "As built"
                            : purpose}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError>{errors.purpose?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.description} className="sm:col-span-2">
          <FieldLabel htmlFor={`revision-description-${drawing.id}`}>
            Description{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Textarea
            id={`revision-description-${drawing.id}`}
            placeholder="e.g. Updated gridline dimensions and door schedule."
            aria-invalid={!!errors.description}
            className="max-h-40 min-h-20 rounded-xl bg-background/60 px-3.5 py-2.5"
            {...register("description")}
          />
          <FieldError>{errors.description?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.fileUrl} className="sm:col-span-2">
          <FieldLabel htmlFor={`revision-file-${drawing.id}`}>
            File URL{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLabel>
          <Input
            id={`revision-file-${drawing.id}`}
            autoComplete="off"
            placeholder="https://…"
            aria-invalid={!!errors.fileUrl}
            className={authInputClassName}
            {...register("fileUrl")}
          />
          <FieldError>{errors.fileUrl?.message}</FieldError>
        </Field>
      </div>

      <div className="mt-4 flex justify-end">
        <Button
          type="submit"
          disabled={createRevision.isPending}
          className="h-10 rounded-full px-5"
        >
          {createRevision.isPending ? "Issuing…" : "Issue revision"}
        </Button>
      </div>
    </form>
  )
}
