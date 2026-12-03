"use client"

import { useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { ExternalLink, Plus, Trash2 } from "lucide-react"
import { Controller, useForm, type DefaultValues } from "react-hook-form"

import { DatePicker } from "@/components/date-picker"
import { LoadError } from "@/components/load-error"
import {
  ProcurementRequestStatusBadge,
  ProcurementUrgencyBadge,
} from "@/components/procurement/procurement-badges"
import { SupplierCombobox } from "@/components/procurement/supplier-combobox"
import { tableCellClassName, tableHeadClassName } from "@/components/table-card"
import { Badge } from "@/components/ui/badge"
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
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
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
  useCreateQuotation,
  useDeleteQuotation,
  useQuotations,
  useSelectQuotation,
  useSuppliers,
} from "@/hooks/use-procurement"
import { useProjects } from "@/hooks/use-projects"
import { getErrorMessage } from "@/lib/api/errors"
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatShortDateTime,
} from "@/lib/format"
import { quotationSchema } from "@/lib/schemas/procurement"
import {
  shortReference,
  type ProcurementRequest,
  type Quotation,
  type QuotationFormValues,
} from "@/lib/types/procurement"

const selectTriggerClassName = "h-11! w-full rounded-xl bg-background/60 px-3.5"

const textareaClassName =
  "max-h-48 min-h-20 rounded-xl bg-background/60 px-3.5 py-2.5"

type RequestDetailDialogProps = {
  request: ProcurementRequest
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Where focus goes when the dialog closes, since it has no trigger. */
  onCloseAutoFocus?: (event: Event) => void
}

/** A request's details and its quotations, with the winning quote picker. */
export function RequestDetailDialog({
  request,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: RequestDetailDialogProps) {
  const [adding, setAdding] = useState(false)
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null
  )
  const quotations = useQuotations(request.id, { enabled: open })
  const suppliers = useSuppliers({}, { enabled: open })
  const projects = useProjects()
  const selectQuotation = useSelectQuotation()
  const deleteQuotation = useDeleteQuotation()

  const projectName =
    projects.data?.find((project) => project.id === request.projectId)?.name ??
    request.projectId

  const supplierNames = useMemo(
    () =>
      new Map(
        (suppliers.data ?? []).map((supplier) => [supplier.id, supplier.name])
      ),
    [suppliers.data]
  )

  const canQuote = request.status !== "Rejected" && request.status !== "Closed"

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setAdding(false)
      setConfirmingDeleteId(null)
      selectQuotation.reset()
      deleteQuotation.reset()
    }
    onOpenChange(nextOpen)
  }

  function supplierName(quotation: Quotation) {
    if (quotation.supplierId) {
      return (
        supplierNames.get(quotation.supplierId) ??
        `Supplier ${shortReference(quotation.supplierId)}`
      )
    }
    return quotation.supplierName || "No supplier"
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-w-3xl gap-6 rounded-2xl p-5 sm:p-6"
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="text-lg font-bold text-heading">
            Request #{shortReference(request.id)}
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            {request.item} for {projectName}. Collect and compare supplier
            quotations, then pick the winning one.
          </DialogDescription>
          <p className="font-mono text-xs break-all text-muted-foreground">
            {request.id}
          </p>
        </DialogHeader>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-xl bg-muted/40 p-4 sm:grid-cols-4">
          <DetailItem label="Project">{projectName}</DetailItem>
          <DetailItem label="Item">{request.item}</DetailItem>
          <DetailItem label="Quantity">
            {formatNumber(request.qty)}
            {request.unit ? ` ${request.unit}` : ""}
          </DetailItem>
          <DetailItem label="Urgency">
            <ProcurementUrgencyBadge urgency={request.urgency} />
          </DetailItem>
          <DetailItem label="Status">
            <ProcurementRequestStatusBadge status={request.status} />
          </DetailItem>
          <DetailItem label="Requested by">
            <span title={request.requestedBy}>
              User {shortReference(request.requestedBy)}
            </span>
          </DetailItem>
          <DetailItem label="Requested on">
            {formatShortDateTime(request.createdAt)}
          </DetailItem>
          <DetailItem label="Approved">
            {request.approvedAt ? (
              <span title={request.approvedBy ?? undefined}>
                {formatShortDateTime(request.approvedAt)}
              </span>
            ) : (
              "Not yet"
            )}
          </DetailItem>
          {request.decisionReason && (
            <div className="col-span-2 flex flex-col gap-0.5 sm:col-span-4">
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Decision note
              </dt>
              <dd className="text-sm leading-relaxed">
                {request.decisionReason}
              </dd>
            </div>
          )}
          {request.purpose && (
            <div className="col-span-2 flex flex-col gap-0.5 sm:col-span-4">
              <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Purpose
              </dt>
              <dd className="text-sm leading-relaxed">{request.purpose}</dd>
            </div>
          )}
        </dl>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <h3 className="font-heading font-bold">Quotations</h3>
              <p className="text-xs text-muted-foreground">
                The selected quote can be linked to a purchase order.
              </p>
            </div>
            {canQuote && !adding && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setAdding(true)}
                className="h-9 rounded-full px-4"
              >
                <Plus aria-hidden="true" />
                Add quotation
              </Button>
            )}
          </div>

          {adding && (
            <AddQuotationForm
              request={request}
              onAdded={() => setAdding(false)}
              onCancel={() => setAdding(false)}
            />
          )}

          {quotations.isError ? (
            <LoadError
              error={quotations.error}
              fallback="We couldn't load this request's quotations."
              onRetry={() => quotations.refetch()}
              isRetrying={quotations.isFetching}
            />
          ) : (
            <Table className="min-w-[46rem]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className={tableHeadClassName}>Supplier</TableHead>
                  <TableHead className={tableHeadClassName}>Amount</TableHead>
                  <TableHead className={tableHeadClassName}>
                    Lead time
                  </TableHead>
                  <TableHead className={tableHeadClassName}>
                    Valid until
                  </TableHead>
                  <TableHead className={tableHeadClassName}>Notes</TableHead>
                  <TableHead className={tableHeadClassName}>Status</TableHead>
                  <TableHead className={tableHeadClassName}>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="[&_tr:last-child]:border-b">
                {quotations.isPending ? (
                  [0, 1].map((row) => (
                    <TableRow key={row} className="hover:bg-transparent">
                      {Array.from({ length: 7 }, (_, cell) => (
                        <TableCell key={cell} className={tableCellClassName}>
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (quotations.data ?? []).length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={7}
                      className="px-2.5 py-6 text-center text-muted-foreground"
                    >
                      No quotations yet.
                      {canQuote &&
                        " Add the first quote to start comparing suppliers."}
                    </TableCell>
                  </TableRow>
                ) : (
                  (quotations.data ?? []).map((quotation) => (
                    <TableRow key={quotation.id}>
                      <TableCell
                        className={`${tableCellClassName} min-w-32 font-medium`}
                      >
                        {supplierName(quotation)}
                      </TableCell>
                      <TableCell
                        className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                      >
                        {formatCurrency(quotation.amount)}
                      </TableCell>
                      <TableCell
                        className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                      >
                        {quotation.leadTimeDays === null
                          ? "—"
                          : `${formatNumber(quotation.leadTimeDays)} days`}
                      </TableCell>
                      <TableCell
                        className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                      >
                        {quotation.validUntil
                          ? formatDate(quotation.validUntil)
                          : "—"}
                      </TableCell>
                      <TableCell
                        className={`${tableCellClassName} max-w-48 text-muted-foreground`}
                      >
                        <p>{quotation.notes || "—"}</p>
                        {quotation.documentUrl && (
                          <a
                            href={quotation.documentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-flex items-center gap-1 text-xs text-primary underline-offset-4 hover:underline"
                          >
                            <ExternalLink
                              aria-hidden="true"
                              className="size-3"
                            />
                            Document
                          </a>
                        )}
                      </TableCell>
                      <TableCell className={tableCellClassName}>
                        {quotation.selected ? (
                          <Badge variant="success">Selected</Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className={`${tableCellClassName} w-0 py-1.5`}>
                        <div className="flex justify-end gap-1">
                          {confirmingDeleteId === quotation.id ? (
                            <>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                disabled={deleteQuotation.isPending}
                                onClick={() =>
                                  deleteQuotation.mutate(
                                    { quotation },
                                    {
                                      onSuccess: () =>
                                        setConfirmingDeleteId(null),
                                    }
                                  )
                                }
                                className="h-8 rounded-full px-3 text-xs"
                              >
                                {deleteQuotation.isPending
                                  ? "Deleting…"
                                  : "Delete"}
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={deleteQuotation.isPending}
                                onClick={() => setConfirmingDeleteId(null)}
                                className="h-8 rounded-full px-3 text-xs"
                              >
                                Cancel
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  quotation.selected ||
                                  selectQuotation.isPending
                                }
                                onClick={() =>
                                  selectQuotation.mutate({ quotation })
                                }
                                className="h-8 rounded-full px-3 text-xs"
                              >
                                {quotation.selected ? "Selected" : "Select"}
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Delete ${formatCurrency(
                                  quotation.amount
                                )} quotation`}
                                onClick={() =>
                                  setConfirmingDeleteId(quotation.id)
                                }
                                className="rounded-full text-muted-foreground"
                              >
                                <Trash2 aria-hidden="true" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </section>
      </DialogContent>
    </Dialog>
  )
}

function DetailItem({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm font-medium break-words">{children}</dd>
    </div>
  )
}

const quotationDefaultValues: DefaultValues<QuotationFormValues> = {
  supplierId: "",
  supplierName: "",
  leadTimeDays: null,
  validUntil: "",
  notes: "",
  documentUrl: "",
}

function AddQuotationForm({
  request,
  onAdded,
  onCancel,
}: {
  request: ProcurementRequest
  onAdded: () => void
  onCancel: () => void
}) {
  const createQuotation = useCreateQuotation()
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<QuotationFormValues>({
    resolver: zodResolver(quotationSchema),
    defaultValues: quotationDefaultValues,
  })

  function cancel() {
    createQuotation.reset()
    onCancel()
  }

  function onSubmit(data: QuotationFormValues) {
    createQuotation.mutate({ request, data }, { onSuccess: onAdded })
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-xl border bg-muted/20 p-4"
    >
      <p className="mb-4 text-sm font-semibold">New quotation</p>

      {createQuotation.isError && (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {getErrorMessage(
            createQuotation.error,
            "We couldn't add the quotation. Try again."
          )}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.supplierId}>
          <FieldLabel htmlFor="quotation-supplier">Supplier</FieldLabel>
          <Controller
            control={control}
            name="supplierId"
            render={({ field }) => (
              <SupplierCombobox
                id="quotation-supplier"
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={(option) => {
                  field.onChange(option?.value ?? "")
                  // A directory supplier replaces any manual name.
                  if (option) {
                    setValue("supplierName", "", { shouldDirty: true })
                  }
                }}
                onBlur={field.onBlur}
                clearable
                aria-invalid={!!errors.supplierId}
              />
            )}
          />
          <FieldError>{errors.supplierId?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.supplierName}>
          <FieldLabel htmlFor="quotation-supplier-name">
            Or supplier name
          </FieldLabel>
          <Controller
            control={control}
            name="supplierName"
            render={({ field }) => (
              <Input
                id="quotation-supplier-name"
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={(event) => {
                  field.onChange(event.target.value)
                  // Typing a name replaces any directory supplier.
                  if (event.target.value) {
                    setValue("supplierId", "", { shouldDirty: true })
                  }
                }}
                onBlur={field.onBlur}
                autoComplete="off"
                placeholder="e.g. Nairobi Timber Supplies"
                aria-invalid={!!errors.supplierName}
                className={selectTriggerClassName}
              />
            )}
          />
          <FieldDescription>
            Use this when the supplier isn&apos;t in the directory yet.
          </FieldDescription>
          <FieldError>{errors.supplierName?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.amount}>
          <FieldLabel htmlFor="quotation-amount">Amount (KES)</FieldLabel>
          <Input
            id="quotation-amount"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder="e.g. 185000"
            aria-invalid={!!errors.amount}
            className={selectTriggerClassName}
            {...register("amount", { valueAsNumber: true })}
          />
          <FieldError>{errors.amount?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.leadTimeDays}>
          <FieldLabel htmlFor="quotation-lead-time">
            Lead time (days)
          </FieldLabel>
          <Input
            id="quotation-lead-time"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder="e.g. 7"
            aria-invalid={!!errors.leadTimeDays}
            className={selectTriggerClassName}
            {...register("leadTimeDays", {
              setValueAs: (value: string) =>
                value === "" ? null : Number(value),
            })}
          />
          <FieldError>{errors.leadTimeDays?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.validUntil}>
          <FieldLabel htmlFor="quotation-valid-until">Valid until</FieldLabel>
          <Controller
            control={control}
            name="validUntil"
            render={({ field }) => (
              <DatePicker
                id="quotation-valid-until"
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder="Choose the valid-until date"
                aria-invalid={!!errors.validUntil}
              />
            )}
          />
          <FieldError>{errors.validUntil?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.notes} className="sm:col-span-2">
          <FieldLabel htmlFor="quotation-notes">Notes</FieldLabel>
          <Textarea
            id="quotation-notes"
            placeholder="e.g. Price includes delivery to site"
            aria-invalid={!!errors.notes}
            className={textareaClassName}
            {...register("notes")}
          />
          <FieldError>{errors.notes?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.documentUrl} className="sm:col-span-2">
          <FieldLabel htmlFor="quotation-document">Document URL</FieldLabel>
          <Input
            id="quotation-document"
            type="url"
            autoComplete="off"
            placeholder="https://…"
            aria-invalid={!!errors.documentUrl}
            className={selectTriggerClassName}
            {...register("documentUrl")}
          />
          <FieldError>{errors.documentUrl?.message}</FieldError>
        </Field>
      </div>

      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={createQuotation.isPending}
          onClick={cancel}
          className="h-10 rounded-full px-5"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={createQuotation.isPending}
          className="h-10 rounded-full px-5"
        >
          {createQuotation.isPending ? "Adding…" : "Add quotation"}
        </Button>
      </div>
    </form>
  )
}
