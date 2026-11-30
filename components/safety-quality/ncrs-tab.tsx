"use client"

import { useRef, useState } from "react"
import { CircleCheck, EllipsisVertical, Pencil, Trash2 } from "lucide-react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { LoadError } from "@/components/load-error"
import {
  AddNcrDialog,
  UpdateNcrDialog,
} from "@/components/safety-quality/ncr-form-dialog"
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
import { useCloseNcr, useDeleteNcr, useNcrs } from "@/hooks/use-ncrs"
import { formatShortDateTime } from "@/lib/format"
import type { Ncr } from "@/lib/types/safety-quality"

const columnCount = 8

type OpenDialog = "update" | "close" | "delete" | null

/** A project's NCR register, with close and CRUD actions. */
export function NcrsTab({ projectId }: { projectId: string }) {
  const ncrsQuery = useNcrs(projectId)
  const ncrs = ncrsQuery.data ?? []

  return (
    <TableCard
      titleId="ncrs-heading"
      title="Non-conformance reports"
      titleClassName="text-xl text-heading"
      action={<AddNcrDialog projectId={projectId} />}
    >
      {ncrsQuery.isError ? (
        <LoadError
          error={ncrsQuery.error}
          fallback="We couldn't load the NCRs."
          onRetry={() => ncrsQuery.refetch()}
          isRetrying={ncrsQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[62rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Number</TableHead>
              <TableHead className={tableHeadClassName}>Description</TableHead>
              <TableHead className={tableHeadClassName}>Location</TableHead>
              <TableHead className={tableHeadClassName}>Responsible</TableHead>
              <TableHead className={tableHeadClassName}>Raised</TableHead>
              <TableHead className={tableHeadClassName}>
                Corrective action
              </TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {ncrsQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : ncrs.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No NCRs raised on this project yet.
                </TableCell>
              </TableRow>
            ) : (
              ncrs.map((ncr) => (
                <TableRow key={ncr.id}>
                  <TableCell
                    className={`${tableCellClassName} font-semibold whitespace-nowrap`}
                  >
                    {ncr.ncrNumber}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-64`}>
                    {ncr.description}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {ncr.location ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {ncr.responsibleParty ?? "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {formatShortDateTime(ncr.raisedAt)}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-56`}>
                    {ncr.correctiveAction ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StatusBadge status={ncr.status} />
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <NcrActions ncr={ncr} />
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

function NcrActions({ ncr }: { ncr: Ncr }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeNcr = useCloseNcr(ncr.projectId)
  const deleteNcr = useDeleteNcr(ncr.projectId)

  const isClosed = ncr.status.toLowerCase() === "closed"

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  function handleCloseDialogChange(open: boolean) {
    if (!open && !closeNcr.isPending) closeNcr.reset()
    setOpenDialog(open ? "close" : null)
  }

  function handleDeleteDialogChange(open: boolean) {
    if (!open && !deleteNcr.isPending) deleteNcr.reset()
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
            aria-label={`Actions for ${ncr.ncrNumber}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          {!isClosed && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("update")}
            >
              <Pencil aria-hidden="true" />
              Update NCR
            </DropdownMenuItem>
          )}
          {!isClosed && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("close")}
            >
              <CircleCheck aria-hidden="true" />
              Close NCR
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete NCR
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdateNcrDialog
        ncr={ncr}
        open={openDialog === "update"}
        onOpenChange={(open) => setOpenDialog(open ? "update" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "close"}
        onOpenChange={handleCloseDialogChange}
        title={`Close ${ncr.ncrNumber}?`}
        description={
          ncr.correctiveAction
            ? "Closing records that the corrective action resolves it. It can't be edited afterwards."
            : "The NCR needs a recorded corrective action before it can close. Add one first."
        }
        confirmLabel="Close NCR"
        pendingLabel="Closing…"
        isPending={closeNcr.isPending}
        error={closeNcr.error}
        errorFallback="We couldn't close the NCR. Record the corrective action first, then try again."
        onConfirm={() =>
          closeNcr.mutate(ncr, { onSuccess: () => setOpenDialog(null) })
        }
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onOpenChange={handleDeleteDialogChange}
        title="Delete this NCR?"
        description={`${ncr.ncrNumber} will be removed from the register. You can't undo this.`}
        confirmLabel="Delete NCR"
        pendingLabel="Deleting…"
        isPending={deleteNcr.isPending}
        error={deleteNcr.error}
        errorFallback="We couldn't delete this NCR. Try again."
        destructive
        onConfirm={() =>
          deleteNcr.mutate(ncr, { onSuccess: () => setOpenDialog(null) })
        }
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
