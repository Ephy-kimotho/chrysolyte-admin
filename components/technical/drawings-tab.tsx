"use client"

import { useRef, useState } from "react"
import { EllipsisVertical, FileClock, Pencil, Trash2 } from "lucide-react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { LoadError } from "@/components/load-error"
import { StatusBadge } from "@/components/status-badge"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { AddDrawingDialog } from "@/components/technical/drawing-form-dialog"
import { UpdateDrawingDialog } from "@/components/technical/drawing-form-dialog"
import { RevisionsDialog } from "@/components/technical/revisions-dialog"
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
import { useDeleteDrawing, useDrawings } from "@/hooks/use-drawings"
import type { Drawing } from "@/lib/types/technical"

const columnCount = 8

type OpenDialog = "update" | "revisions" | "delete" | null

/** A project's drawing register, with revisions and CRUD actions. */
export function DrawingsTab({ projectId }: { projectId: string }) {
  const drawingsQuery = useDrawings(projectId)
  const drawings = drawingsQuery.data ?? []

  return (
    <TableCard
      titleId="drawings-heading"
      title="Drawing register"
      titleClassName="text-xl text-heading"
      action={<AddDrawingDialog projectId={projectId} />}
    >
      {drawingsQuery.isError ? (
        <LoadError
          error={drawingsQuery.error}
          fallback="We couldn't load the drawings."
          onRetry={() => drawingsQuery.refetch()}
          isRetrying={drawingsQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[56rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Number</TableHead>
              <TableHead className={tableHeadClassName}>Title</TableHead>
              <TableHead className={tableHeadClassName}>Discipline</TableHead>
              <TableHead className={tableHeadClassName}>Scale</TableHead>
              <TableHead className={tableHeadClassName}>Sheet</TableHead>
              <TableHead className={tableHeadClassName}>Revision</TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {drawingsQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : drawings.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No drawings in this project&apos;s register yet.
                </TableCell>
              </TableRow>
            ) : (
              drawings.map((drawing) => (
                <TableRow key={drawing.id}>
                  <TableCell
                    className={`${tableCellClassName} font-semibold whitespace-nowrap`}
                  >
                    {drawing.drawingNumber}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-56`}>
                    {drawing.title}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {drawing.discipline}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {drawing.scale ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {drawing.sheetSize ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {drawing.currentRevision ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StatusBadge status={drawing.status} />
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <DrawingActions drawing={drawing} />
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

function DrawingActions({ drawing }: { drawing: Drawing }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const deleteDrawing = useDeleteDrawing(drawing.projectId)

  // The dialogs open from a menu that's gone by the time they close, so
  // send focus back to the ⋮ button instead.
  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  function handleDeleteDialogChange(open: boolean) {
    if (!open && !deleteDrawing.isPending) deleteDrawing.reset()
    setOpenDialog(open ? "delete" : null)
  }

  return (
    <>
      {/* Non-modal, so the menu closing doesn't fight the dialog for focus. */}
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon-lg"
            aria-label={`Actions for drawing ${drawing.drawingNumber}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 p-1.5">
          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("revisions")}
          >
            <FileClock aria-hidden="true" />
            Revisions
          </DropdownMenuItem>
          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("update")}
          >
            <Pencil aria-hidden="true" />
            Update drawing
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete drawing
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <RevisionsDialog
        drawing={drawing}
        open={openDialog === "revisions"}
        onOpenChange={(open) => setOpenDialog(open ? "revisions" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <UpdateDrawingDialog
        drawing={drawing}
        open={openDialog === "update"}
        onOpenChange={(open) => setOpenDialog(open ? "update" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onOpenChange={handleDeleteDialogChange}
        title="Delete this drawing?"
        description={`${drawing.drawingNumber} — ${drawing.title} and its revisions will no longer be in the register. You can't undo this.`}
        confirmLabel="Delete drawing"
        pendingLabel="Deleting…"
        isPending={deleteDrawing.isPending}
        error={deleteDrawing.error}
        errorFallback="We couldn't delete this drawing. Try again."
        destructive
        onConfirm={() =>
          deleteDrawing.mutate(drawing, {
            onSuccess: () => setOpenDialog(null),
          })
        }
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
