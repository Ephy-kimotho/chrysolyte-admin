"use client"

import { useState } from "react"
import { X } from "lucide-react"

import { LoadError } from "@/components/load-error"
import { AddGrnDialog } from "@/components/procurement/add-grn-dialog"
import { GrnActions } from "@/components/procurement/grn-actions"
import { StoreUpdatedBadge } from "@/components/procurement/procurement-badges"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useGrns, usePurchaseOrders } from "@/hooks/use-procurement"
import { useProjects } from "@/hooks/use-projects"
import { formatShortDateTime } from "@/lib/format"
import { shortReference, summarizeItems } from "@/lib/types/procurement"

const columnCount = 8
const skeletonRows = [0, 1, 2]

/** Goods received notes, with a project filter and delete actions. */
export function GrnsTab() {
  const [projectId, setProjectId] = useState("")

  const grns = useGrns({ projectId: projectId || undefined })
  const purchaseOrders = usePurchaseOrders(
    { projectId: projectId || undefined },
    { enabled: Boolean(projectId) }
  )
  const projects = useProjects()
  const items = grns.data ?? []

  const projectNames = new Map(
    (projects.data ?? []).map((project) => [project.id, project.name])
  )
  const purchaseOrderNumbers = new Map(
    (purchaseOrders.data ?? []).map((order) => [order.id, order.number])
  )

  return (
    <TableCard
      titleId="grns-heading"
      title="Goods received notes"
      titleClassName="text-xl"
      action={<AddGrnDialog defaultProjectId={projectId || undefined} />}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="w-full sm:max-w-64">
          <label htmlFor="grns-project-filter" className="sr-only">
            Filter by project
          </label>
          <ProjectCombobox
            id="grns-project-filter"
            value={projectId}
            onChange={(option) => setProjectId(option?.value ?? "")}
            placeholder="All projects"
            clearable
            className="h-10"
          />
        </div>

        {projectId && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setProjectId("")}
            className="h-10 w-fit rounded-full px-3 text-muted-foreground"
          >
            <X aria-hidden="true" />
            Clear filter
          </Button>
        )}
      </div>

      {grns.isError ? (
        <LoadError
          error={grns.error}
          fallback="We couldn't load the goods received notes."
          onRetry={() => grns.refetch()}
          isRetrying={grns.isFetching}
        />
      ) : (
        <Table
          aria-busy={grns.isPending || grns.isPlaceholderData}
          className="min-w-[58rem]"
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>GRN</TableHead>
              <TableHead className={tableHeadClassName}>Project</TableHead>
              <TableHead className={tableHeadClassName}>
                Purchase order
              </TableHead>
              <TableHead className={tableHeadClassName}>Received by</TableHead>
              <TableHead className={tableHeadClassName}>Received on</TableHead>
              <TableHead className={tableHeadClassName}>Items</TableHead>
              <TableHead className={tableHeadClassName}>Store</TableHead>
              <TableHead className={tableHeadClassName}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {grns.isPending ? (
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
                  {projectId
                    ? "No goods received notes for this project yet."
                    : "No goods received notes yet. Record one when a delivery arrives."}
                </TableCell>
              </TableRow>
            ) : (
              items.map((grn) => (
                <TableRow key={grn.id}>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap font-medium`}
                  >
                    {grn.number}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} min-w-32 text-muted-foreground`}
                  >
                    {projectNames.get(grn.projectId) ?? grn.projectId}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap`}
                  >
                    {grn.purchaseOrderId ? (
                      purchaseOrderNumbers.get(grn.purchaseOrderId) ?? (
                        <span
                          className="font-mono text-xs"
                          title={grn.purchaseOrderId}
                        >
                          #{shortReference(grn.purchaseOrderId)}
                        </span>
                      )
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap text-muted-foreground`}
                    title={grn.receivedBy}
                  >
                    User {shortReference(grn.receivedBy)}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    {formatShortDateTime(grn.receivedAt)}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} min-w-44 text-muted-foreground`}
                  >
                    {summarizeItems(grn.items)}
                    {grn.photoUrls.length > 0 && (
                      <p className="mt-1 text-xs">
                        {grn.photoUrls.length} photo
                        {grn.photoUrls.length === 1 ? "" : "s"}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <StoreUpdatedBadge updated={grn.storeUpdated} />
                  </TableCell>
                  <TableCell className={`${tableCellClassName} w-0 py-1.5`}>
                    <div className="flex justify-end">
                      <GrnActions grn={grn} />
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
