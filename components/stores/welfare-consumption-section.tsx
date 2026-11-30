"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"

import { LoadError } from "@/components/load-error"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import { AddWelfareConsumptionDialog } from "@/components/stores/add-welfare-consumption-dialog"
import { DeleteWelfareConsumptionDialog } from "@/components/stores/delete-welfare-consumption-dialog"
import {
  storeCellClassName,
  storeHeadClassName,
} from "@/components/stores/store-card"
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
import { useWelfareConsumption } from "@/hooks/use-welfare-consumption"
import { formatDate, formatNumber } from "@/lib/format"
import { canConsumeWelfare, canDeleteWelfare } from "@/lib/permissions"
import type { WelfareConsumption } from "@/lib/types/people"
import { cn } from "@/lib/utils"
import { useAuth } from "@/providers/auth-provider"

const columnCount = 7
const skeletonRows = [0, 1, 2]

function ConsumptionActions({
  consumption,
}: {
  consumption: Pick<WelfareConsumption, "id" | "item" | "logDate" | "projectId">
}) {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()

  if (!canDeleteWelfare(user)) return null

  return (
    <>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={`Delete the ${consumption.item} entry`}
        onClick={() => setOpen(true)}
        className="rounded-full text-muted-foreground hover:text-destructive"
      >
        <Trash2 aria-hidden="true" />
      </Button>
      <DeleteWelfareConsumptionDialog
        consumption={consumption}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}

/** What each project's workers consumed, with a log entry dialog. */
export function WelfareConsumptionSection() {
  const [projectId, setProjectId] = useState("")
  const consumptionQuery = useWelfareConsumption({
    projectId: projectId || undefined,
  })
  const { user } = useAuth()
  const entries = consumptionQuery.data ?? []

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-heading text-base font-bold text-heading">
            Consumption log
          </h4>
          <p className="text-xs text-muted-foreground">
            Food and toiletries used on site each day.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="consumption-project-filter" className="sr-only">
            Filter consumption by project
          </label>
          <ProjectCombobox
            id="consumption-project-filter"
            value={projectId}
            onChange={(option) => setProjectId(option?.value ?? "")}
            placeholder="All projects"
            clearable
            className="h-8! min-w-44"
          />
          {canConsumeWelfare(user) && (
            <AddWelfareConsumptionDialog
              defaultProjectId={projectId || undefined}
            />
          )}
        </div>
      </div>

      {consumptionQuery.isError ? (
        <LoadError
          error={consumptionQuery.error}
          fallback="We couldn't load the welfare consumption log."
          onRetry={() => consumptionQuery.refetch()}
          isRetrying={consumptionQuery.isFetching}
        />
      ) : (
        <Table
          aria-busy={
            consumptionQuery.isPending || consumptionQuery.isPlaceholderData
          }
          className={cn(
            "min-w-[48rem] transition-opacity",
            consumptionQuery.isPlaceholderData && "opacity-60"
          )}
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={storeHeadClassName}>Date</TableHead>
              <TableHead className={storeHeadClassName}>Project</TableHead>
              <TableHead className={storeHeadClassName}>Item</TableHead>
              <TableHead className={storeHeadClassName}>Category</TableHead>
              <TableHead className={storeHeadClassName}>Workers</TableHead>
              <TableHead className={storeHeadClassName}>Quantity</TableHead>
              <TableHead className={storeHeadClassName}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {consumptionQuery.isPending ? (
              skeletonRows.map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={storeCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : entries.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  Nothing has been logged yet.
                </TableCell>
              </TableRow>
            ) : (
              entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell
                    className={`${storeCellClassName} whitespace-nowrap tabular-nums`}
                  >
                    <time dateTime={entry.logDate}>
                      {formatDate(entry.logDate)}
                    </time>
                  </TableCell>
                  <TableCell className={storeCellClassName}>
                    {entry.projectId}
                  </TableCell>
                  <TableCell className={`${storeCellClassName} font-medium`}>
                    {entry.item}
                  </TableCell>
                  <TableCell className={storeCellClassName}>
                    {entry.category}
                  </TableCell>
                  <TableCell className={`${storeCellClassName} tabular-nums`}>
                    {formatNumber(entry.workerCount)}
                  </TableCell>
                  <TableCell className={`${storeCellClassName} tabular-nums`}>
                    {formatNumber(entry.quantityConsumed)}
                  </TableCell>
                  <TableCell className={`${storeCellClassName} w-0 py-1.5`}>
                    <div className="flex justify-end">
                      <ConsumptionActions consumption={entry} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
