"use client"

import { useRef, useState } from "react"
import {
  EllipsisVertical,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { LoadError } from "@/components/load-error"
import {
  AddPpeDialog,
  UpdatePpeDialog,
} from "@/components/safety-quality/ppe-form-dialog"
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
import { useDeletePpe, usePpe, useReturnPpe } from "@/hooks/use-ppe"
import { useStaffNames } from "@/hooks/use-staff-names"
import { formatDate } from "@/lib/format"
import type { PpeIssuance } from "@/lib/types/safety-quality"

const columnCount = 7

type OpenDialog = "update" | "return" | "delete" | null

/** A project's PPE issuances, with return and CRUD actions. */
export function PpeTab({ projectId }: { projectId: string }) {
  const ppeQuery = usePpe(projectId)
  const issuances = ppeQuery.data ?? []
  const staffNames = useStaffNames()

  return (
    <TableCard
      titleId="ppe-heading"
      title="PPE issuances"
      titleClassName="text-xl text-heading"
      action={<AddPpeDialog projectId={projectId} />}
    >
      {ppeQuery.isError ? (
        <LoadError
          error={ppeQuery.error}
          fallback="We couldn't load the PPE issuances."
          onRetry={() => ppeQuery.refetch()}
          isRetrying={ppeQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[54rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Staff member</TableHead>
              <TableHead className={tableHeadClassName}>Item</TableHead>
              <TableHead className={tableHeadClassName}>Qty</TableHead>
              <TableHead className={tableHeadClassName}>Issued</TableHead>
              <TableHead className={tableHeadClassName}>Condition</TableHead>
              <TableHead className={tableHeadClassName}>Returned</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {ppeQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : issuances.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No PPE has been issued on this project yet.
                </TableCell>
              </TableRow>
            ) : (
              issuances.map((ppe) => (
                <TableRow key={ppe.id}>
                  <TableCell className={`${tableCellClassName} min-w-40`}>
                    {staffNames.get(ppe.staffId) ?? "—"}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-40`}>
                    {ppe.item}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} tabular-nums`}>
                    {ppe.qtyIssued}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    <time dateTime={ppe.issuedDate}>
                      {formatDate(ppe.issuedDate)}
                    </time>
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {ppe.condition ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {ppe.returnedDate ? (
                      <time
                        dateTime={ppe.returnedDate}
                        className="tabular-nums"
                      >
                        {formatDate(ppe.returnedDate)}
                      </time>
                    ) : (
                      <StatusBadge status="Outstanding" />
                    )}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <PpeActions ppe={ppe} />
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

function PpeActions({ ppe }: { ppe: PpeIssuance }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const returnPpe = useReturnPpe(ppe.projectId)
  const deletePpe = useDeletePpe(ppe.projectId)
  const isOutstanding = ppe.returnedDate === null

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  function handleReturnDialogChange(open: boolean) {
    if (!open && !returnPpe.isPending) returnPpe.reset()
    setOpenDialog(open ? "return" : null)
  }

  function handleDeleteDialogChange(open: boolean) {
    if (!open && !deletePpe.isPending) deletePpe.reset()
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
            aria-label={`Actions for ${ppe.item}`}
            className="rounded-full text-muted-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 p-1.5">
          {isOutstanding && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("return")}
            >
              <RotateCcw aria-hidden="true" />
              Mark returned
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className="h-9 px-2"
            onSelect={() => setOpenDialog("update")}
          >
            <Pencil aria-hidden="true" />
            Update issuance
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete issuance
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdatePpeDialog
        ppe={ppe}
        open={openDialog === "update"}
        onOpenChange={(open) => setOpenDialog(open ? "update" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "return"}
        onOpenChange={handleReturnDialogChange}
        title={`Mark ${ppe.item} as returned?`}
        description="The issuance will be marked returned today and stop showing as outstanding."
        confirmLabel="Mark returned"
        pendingLabel="Saving…"
        isPending={returnPpe.isPending}
        error={returnPpe.error}
        errorFallback="We couldn't mark this issuance as returned. Try again."
        onConfirm={() =>
          returnPpe.mutate(ppe, { onSuccess: () => setOpenDialog(null) })
        }
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onOpenChange={handleDeleteDialogChange}
        title="Delete this PPE record?"
        description={`The ${ppe.item} issuance will be removed. You can't undo this.`}
        confirmLabel="Delete record"
        pendingLabel="Deleting…"
        isPending={deletePpe.isPending}
        error={deletePpe.error}
        errorFallback="We couldn't delete this PPE record. Try again."
        destructive
        onConfirm={() =>
          deletePpe.mutate(ppe, { onSuccess: () => setOpenDialog(null) })
        }
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}
