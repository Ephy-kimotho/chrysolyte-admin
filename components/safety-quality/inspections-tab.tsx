"use client"

import { useRef, useState } from "react"
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { LoadError } from "@/components/load-error"
import {
  AddInspectionDialog,
  UpdateInspectionDialog,
} from "@/components/safety-quality/inspection-form-dialog"
import { StatusBadge } from "@/components/status-badge"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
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
import {
  useDeleteInspection,
  useInspections,
} from "@/hooks/use-inspections"
import { formatDate } from "@/lib/format"
import type { Inspection } from "@/lib/types/safety-quality"

const columnCount = 6

type OpenDialog = "update" | "delete" | null

/** A project's inspections, with add, edit and delete actions. */
export function InspectionsTab({ projectId }: { projectId: string }) {
  const inspectionsQuery = useInspections(projectId)
  const inspections = inspectionsQuery.data ?? []

  return (
    <TableCard
      titleId="inspections-heading"
      title="Inspections"
      titleClassName="text-xl text-heading"
      action={<AddInspectionDialog projectId={projectId} />}
    >
      {inspectionsQuery.isError ? (
        <LoadError
          error={inspectionsQuery.error}
          fallback="We couldn't load the inspections."
          onRetry={() => inspectionsQuery.refetch()}
          isRetrying={inspectionsQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[50rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Date</TableHead>
              <TableHead className={tableHeadClassName}>Type</TableHead>
              <TableHead className={tableHeadClassName}>Inspector</TableHead>
              <TableHead className={tableHeadClassName}>Result</TableHead>
              <TableHead className={tableHeadClassName}>Notes</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {inspectionsQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : inspections.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No inspections recorded on this project yet.
                </TableCell>
              </TableRow>
            ) : (
              inspections.map((inspection) => (
                <TableRow key={inspection.id}>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    <time dateTime={inspection.inspectionDate}>
                      {formatDate(inspection.inspectionDate)}
                    </time>
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {inspection.inspectionType}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {inspection.inspector ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StatusBadge status={inspection.overallResult} />
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-64`}>
                    {inspection.notes ?? "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <InspectionActions inspection={inspection} />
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

function InspectionActions({ inspection }: { inspection: Inspection }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const deleteInspection = useDeleteInspection(inspection.projectId)

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  function handleDeleteDialogChange(open: boolean) {
    if (!open && !deleteInspection.isPending) deleteInspection.reset()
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
            aria-label={`Actions for the ${inspection.inspectionDate} inspection`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("update")}
          >
            <Pencil aria-hidden="true" />
            Update inspection
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete inspection
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdateInspectionDialog
        inspection={inspection}
        open={openDialog === "update"}
        onOpenChange={(open) => setOpenDialog(open ? "update" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onOpenChange={handleDeleteDialogChange}
        title="Delete this inspection?"
        description={`The ${inspection.inspectionType} inspection from ${inspection.inspectionDate} will be removed. You can't undo this.`}
        confirmLabel="Delete inspection"
        pendingLabel="Deleting…"
        isPending={deleteInspection.isPending}
        error={deleteInspection.error}
        errorFallback="We couldn't delete this inspection. Try again."
        destructive
        onConfirm={() =>
          deleteInspection.mutate(inspection, {
            onSuccess: () => setOpenDialog(null),
          })
        }
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
