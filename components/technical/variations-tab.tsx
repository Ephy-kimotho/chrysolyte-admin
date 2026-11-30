"use client"

import { useRef, useState } from "react"
import {
  CircleCheck,
  EllipsisVertical,
  Pencil,
  ThumbsDown,
  Trash2,
} from "lucide-react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { LoadError } from "@/components/load-error"
import { StatusBadge } from "@/components/status-badge"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import {
  AddVariationDialog,
  UpdateVariationDialog,
} from "@/components/technical/variation-form-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStaffNames } from "@/hooks/use-staff-names"
import {
  useDecideVariation,
  useDeleteVariation,
  useVariations,
} from "@/hooks/use-variations"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Variation } from "@/lib/types/technical"

const columnCount = 8

type OpenDialog = "update" | "approve" | "reject" | "delete" | null

function formatProgramme(days: number | null) {
  if (days === null) return "—"
  if (days === 0) return "No change"
  const sign = days > 0 ? "+" : ""
  return `${sign}${days} ${days === 1 || days === -1 ? "day" : "days"}`
}

/** A project's variation register, with approve, reject and CRUD actions. */
export function VariationsTab({ projectId }: { projectId: string }) {
  const variationsQuery = useVariations(projectId)
  const variations = variationsQuery.data ?? []
  const staffNames = useStaffNames()

  return (
    <TableCard
      titleId="variations-heading"
      title="Variation register"
      titleClassName="text-xl text-heading"
      action={<AddVariationDialog projectId={projectId} />}
    >
      {variationsQuery.isError ? (
        <LoadError
          error={variationsQuery.error}
          fallback="We couldn't load the variations."
          onRetry={() => variationsQuery.refetch()}
          isRetrying={variationsQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[62rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Number</TableHead>
              <TableHead className={tableHeadClassName}>Description</TableHead>
              <TableHead className={tableHeadClassName}>Instructed by</TableHead>
              <TableHead className={tableHeadClassName}>Date</TableHead>
              <TableHead className={tableHeadClassName}>Cost</TableHead>
              <TableHead className={tableHeadClassName}>Programme</TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {variationsQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : variations.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No variations for this project yet.
                </TableCell>
              </TableRow>
            ) : (
              variations.map((variation) => (
                <TableRow key={variation.id}>
                  <TableCell
                    className={`${tableCellClassName} font-semibold whitespace-nowrap`}
                  >
                    {variation.variationNumber}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-64`}>
                    {variation.description}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {variation.instructedBy
                      ? (staffNames.get(variation.instructedBy) ?? "—")
                      : "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {variation.instructionDate
                      ? formatDate(variation.instructionDate)
                      : "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {variation.costImplication === null
                      ? "—"
                      : formatCurrency(variation.costImplication)}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {formatProgramme(variation.programmeImplication)}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StatusBadge status={variation.status} />
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <VariationActions variation={variation} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </TableCard>
  )
}

function VariationActions({ variation }: { variation: Variation }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const decideVariation = useDecideVariation(variation.projectId)
  const deleteVariation = useDeleteVariation(variation.projectId)

  const status = variation.status.toLowerCase()
  const isDecided =
    status === "approved" || status === "rejected" || status === "withdrawn"

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  function handleDecideDialogChange(open: boolean) {
    if (!open && !decideVariation.isPending) decideVariation.reset()
    setOpenDialog(open ? "approve" : null)
  }

  function handleRejectDialogChange(open: boolean) {
    if (!open && !decideVariation.isPending) decideVariation.reset()
    setOpenDialog(open ? "reject" : null)
  }

  function handleDeleteDialogChange(open: boolean) {
    if (!open && !deleteVariation.isPending) deleteVariation.reset()
    setOpenDialog(open ? "delete" : null)
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-lg"
            aria-label={`Actions for ${variation.variationNumber}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 p-1.5">
          {!isDecided && (
            <>
              <DropdownMenuItem
                className="h-9 px-2"
                onSelect={() => setOpenDialog("update")}
              >
                <Pencil aria-hidden="true" />
                Update variation
              </DropdownMenuItem>
              <DropdownMenuItem
                className="h-9 px-2"
                onSelect={() => setOpenDialog("approve")}
              >
                <CircleCheck aria-hidden="true" />
                Approve variation
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                className="h-9 px-2"
                onSelect={() => setOpenDialog("reject")}
              >
                <ThumbsDown aria-hidden="true" />
                Reject variation
              </DropdownMenuItem>
            </>
          )}
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete variation
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdateVariationDialog
        variation={variation}
        open={openDialog === "update"}
        onOpenChange={(open) => setOpenDialog(open ? "update" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "approve"}
        onOpenChange={handleDecideDialogChange}
        title={`Approve ${variation.variationNumber}?`}
        description="Approving records the variation as accepted. It can't be edited afterwards."
        confirmLabel="Approve variation"
        pendingLabel="Approving…"
        isPending={decideVariation.isPending}
        error={decideVariation.error}
        errorFallback="We couldn't approve the variation. Try again."
        onConfirm={() =>
          decideVariation.mutate(
            { variation, approved: true },
            { onSuccess: () => setOpenDialog(null) }
          )
        }
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "reject"}
        onOpenChange={handleRejectDialogChange}
        title={`Reject ${variation.variationNumber}?`}
        description="Rejecting records the variation as declined. It can't be edited afterwards."
        confirmLabel="Reject variation"
        pendingLabel="Rejecting…"
        isPending={decideVariation.isPending}
        error={decideVariation.error}
        errorFallback="We couldn't reject the variation. Try again."
        destructive
        onConfirm={() =>
          decideVariation.mutate(
            { variation, approved: false },
            { onSuccess: () => setOpenDialog(null) }
          )
        }
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onOpenChange={handleDeleteDialogChange}
        title="Delete this variation?"
        description={`${variation.variationNumber} will be removed from the register. You can't undo this.`}
        confirmLabel="Delete variation"
        pendingLabel="Deleting…"
        isPending={deleteVariation.isPending}
        error={deleteVariation.error}
        errorFallback="We couldn't delete this variation. Try again."
        destructive
        onConfirm={() =>
          deleteVariation.mutate(variation, {
            onSuccess: () => setOpenDialog(null),
          })
        }
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
