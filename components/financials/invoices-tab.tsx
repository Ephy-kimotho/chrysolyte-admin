"use client"

import { useEffect, useState } from "react"
import { format } from "date-fns"
import {
  DownloadIcon,
  EllipsisVerticalIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"

import { DatePicker } from "@/components/date-picker"
import { LoadError } from "@/components/load-error"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  useCreateInvoice,
  useDeleteInvoice,
  useDownloadInvoicePdf,
  useInvoices,
  useUpdateInvoice,
} from "@/hooks/use-finance"
import { useProjects } from "@/hooks/use-projects"
import { formatCurrency, formatDate } from "@/lib/format"
import {
  invoiceStatuses,
  type Invoice,
  type InvoiceStatus,
} from "@/lib/types/finance"

const columnCount = 7

const statusTone: Record<InvoiceStatus, string> = {
  Draft: "bg-muted text-muted-foreground",
  Sent: "bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200",
  Paid: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200",
  Overdue: "bg-destructive/10 text-destructive",
  Cancelled: "bg-muted text-muted-foreground line-through",
}

export function InvoicesTab() {
  const [projectId, setProjectId] = useState<string>()
  const [dialog, setDialog] = useState<{ invoice?: Invoice } | null>(null)
  const invoices = useInvoices(projectId)
  const projects = useProjects()
  const projectNames = new Map(projects.data?.map((p) => [p.id, p.name]))
  const rows = invoices.data ?? []

  return (
    <>
      <TableCard
        titleId="invoices-heading"
        title="Invoices"
        titleClassName="text-xl text-heading"
        action={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="min-w-56 flex-1 sm:w-64 sm:flex-none">
              <ProjectCombobox
                value={projectId ?? ""}
                onChange={(option) => setProjectId(option?.value || undefined)}
                placeholder="All projects"
                clearable
              />
            </div>
            <Button
              className="h-10 rounded-xl px-4"
              onClick={() => setDialog({})}
            >
              <PlusIcon />
              New invoice
            </Button>
          </div>
        }
      >
        {invoices.isError ? (
          <LoadError
            error={invoices.error}
            fallback="We couldn't load the invoices."
            onRetry={() => invoices.refetch()}
            isRetrying={invoices.isFetching}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[50rem] text-sm">
              <thead>
                <tr className="border-b">
                  <th className={tableHeadClassName}>Invoice</th>
                  <th className={tableHeadClassName}>Project</th>
                  <th className={tableHeadClassName}>Issued</th>
                  <th className={tableHeadClassName}>Due</th>
                  <th className={tableHeadClassName}>Amount</th>
                  <th className={tableHeadClassName}>Status</th>
                  <th className={`${tableHeadClassName} w-12`}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-b">
                {invoices.isPending ? (
                  [0, 1].map((row) => (
                    <tr key={row}>
                      {Array.from({ length: columnCount }, (_, cell) => (
                        <td key={cell} className={tableCellClassName}>
                          <Skeleton className="h-4 w-20" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columnCount}
                      className="px-2.5 py-8 text-center text-muted-foreground"
                    >
                      No invoices yet.
                    </td>
                  </tr>
                ) : (
                  rows.map((invoice) => (
                    <InvoiceRow
                      key={invoice.id}
                      invoice={invoice}
                      projectName={projectNames.get(invoice.projectId)}
                      onEdit={() => setDialog({ invoice })}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </TableCard>

      <InvoiceDialog
        open={Boolean(dialog)}
        onOpenChange={(open) => setDialog(open ? (dialog ?? {}) : null)}
        invoice={dialog?.invoice}
        projectId={projectId}
        projects={projects.data ?? []}
      />
    </>
  )
}

function InvoiceRow({
  invoice,
  projectName,
  onEdit,
}: {
  invoice: Invoice
  projectName?: string
  onEdit: () => void
}) {
  const remove = useDeleteInvoice()
  const pdf = useDownloadInvoicePdf()

  return (
    <tr>
      <td className={`${tableCellClassName} font-medium`}>
        {invoice.invoiceNumber}
      </td>
      <td className={tableCellClassName}>{projectName ?? invoice.projectId}</td>
      <td className={`${tableCellClassName} whitespace-nowrap tabular-nums`}>
        {formatDate(invoice.invoiceDate)}
      </td>
      <td className={`${tableCellClassName} whitespace-nowrap tabular-nums`}>
        {invoice.dueDate ? formatDate(invoice.dueDate) : "—"}
      </td>
      <td className={`${tableCellClassName} whitespace-nowrap tabular-nums`}>
        {formatCurrency(invoice.amount)}
      </td>
      <td className={tableCellClassName}>
        <Badge className={statusTone[invoice.status] ?? "bg-muted"}>
          {invoice.status}
        </Badge>
      </td>
      <td className={`${tableCellClassName} py-2 text-right`}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full text-muted-foreground"
              aria-label={`Actions for ${invoice.invoiceNumber}`}
            >
              <EllipsisVerticalIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 p-1.5">
            <DropdownMenuItem className="h-9 px-2" onSelect={onEdit}>
              <PencilIcon />
              Edit invoice
            </DropdownMenuItem>
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() =>
                pdf.mutate({ id: invoice.id, number: invoice.invoiceNumber })
              }
            >
              <DownloadIcon />
              Download PDF
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              className="h-9 px-2"
              onSelect={() => {
                if (window.confirm(`Delete invoice ${invoice.invoiceNumber}?`)) {
                  remove.mutate(invoice.id)
                }
              }}
            >
              <Trash2Icon />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </td>
    </tr>
  )
}

function InvoiceDialog({
  open,
  onOpenChange,
  invoice,
  projectId,
  projects,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice?: Invoice
  projectId?: string
  projects: { id: string; name: string }[]
}) {
  const create = useCreateInvoice()
  const update = useUpdateInvoice()
  const [form, setForm] = useState({
    projectId: "",
    number: "",
    invoiceDate: "",
    dueDate: "",
    amount: "",
    description: "",
    status: "Draft" as InvoiceStatus,
  })

  useEffect(() => {
    if (!open) return
    setForm({
      projectId: invoice?.projectId ?? projectId ?? projects[0]?.id ?? "",
      number: invoice?.invoiceNumber ?? "",
      invoiceDate: invoice?.invoiceDate ?? format(new Date(), "yyyy-MM-dd"),
      dueDate: invoice?.dueDate ?? "",
      amount: invoice ? String(invoice.amount) : "",
      description: invoice?.description ?? "",
      status: invoice?.status ?? "Draft",
    })
  }, [open, invoice, projectId, projects])

  const pending = create.isPending || update.isPending
  const invalid =
    !form.projectId || !form.number.trim() || !form.amount ||
    Number(form.amount) <= 0

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (invalid) return
    const base = {
      project_id: form.projectId,
      invoice_number: form.number.trim(),
      invoice_date: form.invoiceDate || undefined,
      due_date: form.dueDate || undefined,
      amount: Number(form.amount),
      description: form.description.trim() || undefined,
    }
    if (invoice) {
      update.mutate(
        {
          invoiceId: invoice.id,
          values: {
            due_date: form.dueDate || null,
            amount: Number(form.amount),
            description: form.description.trim() || null,
            status: form.status,
          },
        },
        { onSuccess: () => onOpenChange(false) }
      )
    } else {
      create.mutate(base, { onSuccess: () => onOpenChange(false) })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 overflow-x-hidden p-0">
        <DialogHeader className="gap-1 border-b px-6 py-5">
          <DialogTitle>{invoice ? "Edit invoice" : "New invoice"}</DialogTitle>
          <DialogDescription>
            Track a client invoice and its payment status.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate>
          <div className="grid gap-4 px-6 py-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="invoice-project">Project</FieldLabel>
                <Select
                  value={form.projectId}
                  onValueChange={(value) =>
                    setForm((f) => ({ ...f, projectId: value }))
                  }
                  disabled={Boolean(invoice)}
                >
                  <SelectTrigger id="invoice-project">
                    <SelectValue placeholder="Choose a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="invoice-number">Invoice number</FieldLabel>
                <Input
                  id="invoice-number"
                  value={form.number}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, number: e.target.value }))
                  }
                  disabled={Boolean(invoice)}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="invoice-date">Invoice date</FieldLabel>
                <DatePicker
                  id="invoice-date"
                  value={form.invoiceDate}
                  onChange={(value) =>
                    setForm((f) => ({ ...f, invoiceDate: value }))
                  }
                  disabled={Boolean(invoice)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="invoice-due">Due date</FieldLabel>
                <DatePicker
                  id="invoice-due"
                  value={form.dueDate}
                  onChange={(value) =>
                    setForm((f) => ({ ...f, dueDate: value }))
                  }
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="invoice-amount">Amount (KES)</FieldLabel>
                <Input
                  id="invoice-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, amount: e.target.value }))
                  }
                />
                <FieldError>
                  {!form.amount || Number(form.amount) <= 0
                    ? "Enter a positive amount."
                    : null}
                </FieldError>
              </Field>
              {invoice ? (
                <Field>
                  <FieldLabel htmlFor="invoice-status">Status</FieldLabel>
                  <Select
                    value={form.status}
                    onValueChange={(value) =>
                      setForm((f) => ({
                        ...f,
                        status: value as InvoiceStatus,
                      }))
                    }
                  >
                    <SelectTrigger id="invoice-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {invoiceStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              ) : null}
            </div>
            <Field>
              <FieldLabel htmlFor="invoice-description">Description</FieldLabel>
              <Textarea
                id="invoice-description"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="What this invoice covers."
              />
            </Field>
          </div>
          <DialogFooter className="border-t px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-xl px-5"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 rounded-xl px-5"
              disabled={pending || invalid}
            >
              {pending && <Loader2Icon className="animate-spin" />}
              {invoice ? "Save invoice" : "Create invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
