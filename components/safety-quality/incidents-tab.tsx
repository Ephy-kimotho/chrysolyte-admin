"use client"

import { useEffect, useRef, useState } from "react"
import {
  CircleCheck,
  EllipsisVertical,
  Pencil,
  Trash2,
} from "lucide-react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { LoadError } from "@/components/load-error"
import {
  AddIncidentDialog,
  UpdateIncidentDialog,
} from "@/components/safety-quality/incident-form-dialog"
import { StatusBadge } from "@/components/status-badge"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field, FieldLabel } from "@/components/ui/field"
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
  useCloseIncident,
  useDeleteIncident,
  useIncidents,
} from "@/hooks/use-incidents"
import { useStaffNames } from "@/hooks/use-staff-names"
import { getErrorMessage } from "@/lib/api/errors"
import { formatDate } from "@/lib/format"
import type { Incident } from "@/lib/types/safety-quality"

const columnCount = 8

type OpenDialog = "update" | "close" | "delete" | null

const incidentTypeLabels: Record<string, string> = {
  NearMiss: "Near miss",
  PropertyDamage: "Property damage",
}

/** A project's incidents, with close and CRUD actions. */
export function IncidentsTab({ projectId }: { projectId: string }) {
  const incidentsQuery = useIncidents(projectId)
  const incidents = incidentsQuery.data ?? []
  const staffNames = useStaffNames()

  return (
    <TableCard
      titleId="incidents-heading"
      title="Incident register"
      titleClassName="text-xl text-heading"
      action={<AddIncidentDialog projectId={projectId} />}
    >
      {incidentsQuery.isError ? (
        <LoadError
          error={incidentsQuery.error}
          fallback="We couldn't load the incidents."
          onRetry={() => incidentsQuery.refetch()}
          isRetrying={incidentsQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[62rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Date</TableHead>
              <TableHead className={tableHeadClassName}>Type</TableHead>
              <TableHead className={tableHeadClassName}>Severity</TableHead>
              <TableHead className={tableHeadClassName}>Description</TableHead>
              <TableHead className={tableHeadClassName}>Injured party</TableHead>
              <TableHead className={tableHeadClassName}>Action taken</TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {incidentsQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : incidents.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No incidents reported on this project.
                </TableCell>
              </TableRow>
            ) : (
              incidents.map((incident) => (
                <TableRow key={incident.id}>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    <time dateTime={incident.incidentDate}>
                      {formatDate(incident.incidentDate)}
                    </time>
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {incidentTypeLabels[incident.type] ?? incident.type}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StatusBadge status={incident.severity} />
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-64`}>
                    {incident.description}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {incident.injuredPartyId
                      ? (staffNames.get(incident.injuredPartyId) ?? "—")
                      : "—"}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-56`}>
                    {incident.actionTaken ?? "—"}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StatusBadge status={incident.open ? "Open" : "Closed"} />
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <IncidentActions incident={incident} />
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

function IncidentActions({ incident }: { incident: Incident }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const deleteIncident = useDeleteIncident(incident.projectId)

  function focusTrigger(event: Event) {
    event.preventDefault()
    triggerRef.current?.focus()
  }

  function handleDeleteDialogChange(open: boolean) {
    if (!open && !deleteIncident.isPending) deleteIncident.reset()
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
            aria-label={`Actions for the ${incident.incidentDate} incident`}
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
            Update incident
          </DropdownMenuItem>
          {incident.open && (
            <DropdownMenuItem
              className="h-9 px-2"
              onSelect={() => setOpenDialog("close")}
            >
              <CircleCheck aria-hidden="true" />
              Close incident
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            variant="destructive"
            className="h-9 px-2"
            onSelect={() => setOpenDialog("delete")}
          >
            <Trash2 aria-hidden="true" />
            Delete incident
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UpdateIncidentDialog
        incident={incident}
        open={openDialog === "update"}
        onOpenChange={(open) => setOpenDialog(open ? "update" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <CloseIncidentDialog
        incident={incident}
        open={openDialog === "close"}
        onOpenChange={(open) => setOpenDialog(open ? "close" : null)}
        onCloseAutoFocus={focusTrigger}
      />
      <ConfirmDialog
        open={openDialog === "delete"}
        onOpenChange={handleDeleteDialogChange}
        title="Delete this incident?"
        description={`The ${incident.incidentDate} incident will be removed from the register. You can't undo this.`}
        confirmLabel="Delete incident"
        pendingLabel="Deleting…"
        isPending={deleteIncident.isPending}
        error={deleteIncident.error}
        errorFallback="We couldn't delete this incident. Try again."
        destructive
        onConfirm={() =>
          deleteIncident.mutate(incident, {
            onSuccess: () => setOpenDialog(null),
          })
        }
        onCloseAutoFocus={focusTrigger}
      />
    </>
  )
}

type CloseIncidentDialogProps = {
  incident: Incident
  open: boolean
  onOpenChange: (open: boolean) => void
  onCloseAutoFocus?: (event: Event) => void
}

function CloseIncidentDialog({
  incident,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: CloseIncidentDialogProps) {
  const closeIncident = useCloseIncident(incident.projectId)
  const [action, setAction] = useState(incident.actionTaken ?? "")

  useEffect(() => {
    if (open) setAction(incident.actionTaken ?? "")
  }, [open, incident.actionTaken])

  function handleOpenChange(nextOpen: boolean) {
    if (closeIncident.isPending) return
    onOpenChange(nextOpen)
    if (!nextOpen) closeIncident.reset()
  }

  function handleClose(event: React.MouseEvent) {
    event.preventDefault()
    closeIncident.mutate(
      { incident, action },
      { onSuccess: () => onOpenChange(false) }
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        className="rounded-2xl"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold text-heading">
            Close this incident?
          </AlertDialogTitle>
          <AlertDialogDescription className="leading-relaxed">
            Record the corrective action taken, if it isn&apos;t already on
            file. The incident stops appearing as open.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <Field data-invalid={false}>
          <FieldLabel htmlFor={`close-incident-${incident.id}`}>
            Corrective action
          </FieldLabel>
          <Textarea
            id={`close-incident-${incident.id}`}
            placeholder="e.g. Area barricaded and the team briefed on the revised method."
            value={action}
            onChange={(event) => setAction(event.target.value)}
            className="max-h-60 min-h-24 rounded-xl bg-background/60 px-3.5 py-2.5"
          />
        </Field>

        {!!closeIncident.error && (
          <p
            role="alert"
            className="rounded-xl bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
          >
            {getErrorMessage(
              closeIncident.error,
              "We couldn't close this incident. Record the corrective action first, then try again."
            )}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={closeIncident.isPending}
            className="h-10 rounded-full px-5"
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={closeIncident.isPending}
            onClick={handleClose}
            className="h-10 rounded-full px-5"
          >
            {closeIncident.isPending ? "Closing…" : "Close incident"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
