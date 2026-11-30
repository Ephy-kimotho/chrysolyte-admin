"use client"

import { useRef, useState } from "react"
import {
  CircleCheck,
  EllipsisVertical,
  MessageSquareReply,
  Pencil,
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
  AddRfiDialog,
  RespondRfiDialog,
  UpdateRfiDialog,
} from "@/components/technical/rfi-form-dialog"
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
import { useDrawings } from "@/hooks/use-drawings"
import { useCloseRfi, useDeleteRfi, useRfis } from "@/hooks/use-rfis"
import { useStaffNames } from "@/hooks/use-staff-names"
import { formatShortDateTime } from "@/lib/format"
import type { Rfi } from "@/lib/types/technical"

const columnCount = 8

type OpenDialog = "update" | "respond" | "close" | "delete" | null

/** A project's RFI register, with respond, close and CRUD actions. */
export function RfisTab({ projectId }: { projectId: string }) {
  const rfisQuery = useRfis(projectId)
  const rfis = rfisQuery.data ?? []
  const staffNames = useStaffNames()
  const { data: drawings = [] } = useDrawings(projectId)

  const drawingNumbers = new Map(
    drawings.map((drawing) => [
      drawing.id,
      `${drawing.drawingNumber} — ${drawing.title}`,
    ])
  )

  return (
    <TableCard
      titleId="rfis-heading"
      title="RFI register"
      titleClassName="text-xl text-heading"
      action={<AddRfiDialog projectId={projectId} />}
    >
      {rfisQuery.isError ? (
        <LoadError
          error={rfisQuery.error}
          fallback="We couldn't load the RFIs."
          onRetry={() => rfisQuery.refetch()}
          isRetrying={rfisQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[62rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Number</TableHead>
              <TableHead className={tableHeadClassName}>Question</TableHead>
              <TableHead className={tableHeadClassName}>Response</TableHead>
              <TableHead className={tableHeadClassName}>Directed to</TableHead>
              <TableHead className={tableHeadClassName}>Drawing</TableHead>
              <TableHead className={tableHeadClassName}>Raised</TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {rfisQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rfis.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No RFIs for this project yet.
                </TableCell>
              </TableRow>
            ) : (
              rfis.map((rfi) => (
                <TableRow key={rfi.id}>
                  <TableCell
                    className={`${tableCellClassName} font-semibold whitespace-nowrap`}
                  >
                    {rfi.rfiNumber}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-64`}>
                    {rfi.question}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-64`}>
                    {rfi.response ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {rfi.directedTo
                      ? (staffNames.get(rfi.directedTo) ?? "—")
                      : "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {rfi.drawingId
                      ? (drawingNumbers.get(rfi.drawingId) ?? "—")
                      : "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {formatShortDateTime(rfi.raisedAt)}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StatusBadge status={rfi.status} />
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <RfiActions rfi={rfi} />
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

function RfiActions({ rfi }: { rfi: Rfi }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRfi = useCloseRfi(rfi.projectId)
  const deleteRfi = useDeleteRfi(rfi.projectId)

  const status = rfi.status.toLowerCase()
  const isClosed = status === "closed"
  const isSuperseded = status === "superseded"
  // Closed and superseded RFIs are locked by the API.
  const canEdit = !isClosed && !isSuperseded

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  function handleCloseDialogChange(open: boolean) {
    if (!open && !closeRfi.isPending) closeRfi.reset()
    setOpenDialog(open ? "close" : null)
  }

  function handleDeleteDialogChange(open: boolean) {
    if (!open && !deleteRfi.isPending) deleteRfi.reset()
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
            aria-label={`Actions for ${rfi.rfiNumber}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          {!isClosed && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("respond")}
            >
              <MessageSquareReply aria-hidden="true" />
              {rfi.response ? "Update response" : "Respond"}
            </DropdownMenuItem>
          )}
          {canEdit && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("update")}
            >
              <Pencil aria-hidden="true" />
              Update RFI
            </DropdownMenuItem>
          )}
          {!isClosed && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("close")}
            >
              <CircleCheck aria-hidden="true" />
              Close RFI
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete RFI
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdateRfiDialog
        rfi={rfi}
        open={openDialog === "update"}
        onOpenChange={(open) => setOpenDialog(open ? "update" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <RespondRfiDialog
        rfi={rfi}
        open={openDialog === "respond"}
        onOpenChange={(open) => setOpenDialog(open ? "respond" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "close"}
        onOpenChange={handleCloseDialogChange}
        title={`Close ${rfi.rfiNumber}?`}
        description={
          rfi.response
            ? "Closing records that the answer resolves it. It can't be edited afterwards."
            : "The RFI needs a recorded response before it can close. Add one first."
        }
        confirmLabel="Close RFI"
        pendingLabel="Closing…"
        isPending={closeRfi.isPending}
        error={closeRfi.error}
        errorFallback="We couldn't close the RFI. Record a response first, then try again."
        onConfirm={() =>
          closeRfi.mutate(rfi, { onSuccess: () => setOpenDialog(null) })
        }
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onOpenChange={handleDeleteDialogChange}
        title="Delete this RFI?"
        description={`${rfi.rfiNumber} will be removed from the register. You can't undo this.`}
        confirmLabel="Delete RFI"
        pendingLabel="Deleting…"
        isPending={deleteRfi.isPending}
        error={deleteRfi.error}
        errorFallback="We couldn't delete this RFI. Try again."
        destructive
        onConfirm={() =>
          deleteRfi.mutate(rfi, { onSuccess: () => setOpenDialog(null) })
        }
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
