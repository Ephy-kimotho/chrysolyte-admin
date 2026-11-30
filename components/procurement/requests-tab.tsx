"use client"

import { useState } from "react"
import { X } from "lucide-react"

import { LoadError } from "@/components/load-error"
import { AddRequestDialog } from "@/components/procurement/add-request-dialog"
import {
  ProcurementRequestStatusBadge,
  ProcurementUrgencyBadge,
} from "@/components/procurement/procurement-badges"
import { RequestActions } from "@/components/procurement/request-actions"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { Button } from "@/components/ui/button"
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
import { useProcurementRequests } from "@/hooks/use-procurement"
import { useProjects } from "@/hooks/use-projects"
import { formatNumber } from "@/lib/format"
import {
  procurementRequestStatuses,
  procurementUrgencies,
  shortReference,
  type ProcurementRequestStatus,
  type ProcurementUrgency,
} from "@/lib/types/procurement"

const columnCount = 8
const skeletonRows = [0, 1, 2]
// Radix Select items can't use "", so "all" means no filter.
const allOption = "all"

/** Requests, with project, status and urgency filters and workflow actions. */
export function RequestsTab() {
  const [projectId, setProjectId] = useState("")
  const [status, setStatus] = useState<ProcurementRequestStatus>()
  const [urgency, setUrgency] = useState<ProcurementUrgency>()

  const requests = useProcurementRequests({
    projectId: projectId || undefined,
    status,
    urgency,
  })
  const projects = useProjects()
  const items = requests.data ?? []

  const projectNames = new Map(
    (projects.data ?? []).map((project) => [project.id, project.name])
  )
  const hasFilters = Boolean(projectId || status || urgency)

  function clearFilters() {
    setProjectId("")
    setStatus(undefined)
    setUrgency(undefined)
  }

  return (
    <TableCard
      titleId="procurement-requests-heading"
      title="Procurement requests"
      titleClassName="text-xl"
      action={<AddRequestDialog defaultProjectId={projectId || undefined} />}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="w-full sm:max-w-64">
          <label htmlFor="requests-project-filter" className="sr-only">
            Filter by project
          </label>
          <ProjectCombobox
            id="requests-project-filter"
            value={projectId}
            onChange={(option) => setProjectId(option?.value ?? "")}
            placeholder="All projects"
            clearable
            className="h-10"
          />
        </div>

        <label htmlFor="requests-status-filter" className="sr-only">
          Filter by status
        </label>
        <Select
          value={status ?? allOption}
          onValueChange={(value) =>
            setStatus(
              value === allOption
                ? undefined
                : (value as ProcurementRequestStatus)
            )
          }
        >
          <SelectTrigger
            id="requests-status-filter"
            className="h-10! w-full rounded-xl bg-background/60 px-3 sm:w-44"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value={allOption}>All statuses</SelectItem>
            {procurementRequestStatuses.map((option) => (
              <SelectItem key={option} value={option}>
                {option === "PendingApproval"
                  ? "Pending approval"
                  : option === "OnOrder"
                    ? "On order"
                    : option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <label htmlFor="requests-urgency-filter" className="sr-only">
          Filter by urgency
        </label>
        <Select
          value={urgency ?? allOption}
          onValueChange={(value) =>
            setUrgency(
              value === allOption
                ? undefined
                : (value as ProcurementUrgency)
            )
          }
        >
          <SelectTrigger
            id="requests-urgency-filter"
            className="h-10! w-full rounded-xl bg-background/60 px-3 sm:w-40"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value={allOption}>All urgencies</SelectItem>
            {procurementUrgencies.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={clearFilters}
            className="h-10 w-fit rounded-full px-3 text-muted-foreground"
          >
            <X aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>

      {requests.isError ? (
        <LoadError
          error={requests.error}
          fallback="We couldn't load the procurement requests."
          onRetry={() => requests.refetch()}
          isRetrying={requests.isFetching}
        />
      ) : (
        <Table
          aria-busy={requests.isPending || requests.isPlaceholderData}
          className="min-w-[58rem]"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Request</TableHead>
              <TableHead className={tableHeadClassName}>Project</TableHead>
              <TableHead className={tableHeadClassName}>Item</TableHead>
              <TableHead className={tableHeadClassName}>Qty</TableHead>
              <TableHead className={tableHeadClassName}>Urgency</TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={tableHeadClassName}>
                Requested by
              </TableHead>
              <TableHead className={tableHeadClassName}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {requests.isPending ? (
              skeletonRows.map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  {hasFilters
                    ? "No requests match these filters."
                    : "No procurement requests yet. Raise one to get started."}
                </TableCell>
              </TableRow>
            ) : (
              items.map((request) => (
                <TableRow key={request.id}>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap font-mono text-xs`}
                    title={request.id}
                  >
                    #{shortReference(request.id)}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} min-w-36 text-muted-foreground`}
                  >
                    {projectNames.get(request.projectId) ?? request.projectId}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} min-w-40 font-medium`}
                  >
                    {request.item}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {formatNumber(request.qty)}
                    {request.unit ? ` ${request.unit}` : ""}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <ProcurementUrgencyBadge urgency={request.urgency} />
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <ProcurementRequestStatusBadge status={request.status} />
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap text-muted-foreground`}
                    title={request.requestedBy}
                  >
                    User {shortReference(request.requestedBy)}
                  </TableCell>
                  <TableCell className={`${tableCellClassName} w-0 py-1.5`}>
                    <div className="flex justify-end">
                      <RequestActions request={request} />
                    </div>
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
