"use client"

import { useMemo, useState } from "react"

import { LoadError } from "@/components/load-error"
import { ProjectCombobox } from "@/components/projects/project-combobox"
import { AddWelfareIssuanceDialog } from "@/components/stores/add-welfare-issuance-dialog"
import {
  storeCellClassName,
  storeHeadClassName,
} from "@/components/stores/store-card"
import { WelfareIssuanceActions } from "@/components/stores/welfare-issuance-actions"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStaff } from "@/hooks/use-staff"
import { useWelfareIssuances } from "@/hooks/use-welfare-issuances"
import { formatDate, formatNumber } from "@/lib/format"
import { canIssueWelfare } from "@/lib/permissions"
import { cn } from "@/lib/utils"
import { useAuth } from "@/providers/auth-provider"

const columnCount = 8
const skeletonRows = [0, 1, 2]

/** Welfare items issued to staff, with filters and return actions. */
export function WelfareIssuancesSection() {
  const [projectId, setProjectId] = useState("")
  const issuancesQuery = useWelfareIssuances({
    projectId: projectId || undefined,
  })
  const { data: staff = [] } = useStaff({ activeOnly: false })
  const { user } = useAuth()

  const staffById = useMemo(
    () => new Map(staff.map((member) => [member.id, member])),
    [staff]
  )
  const issuances = issuancesQuery.data ?? []

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-heading text-base font-bold text-heading">
            Issued to staff
          </h4>
          <p className="text-xs text-muted-foreground">
            Items handed out, and what has come back.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="issuance-project-filter" className="sr-only">
            Filter issuances by project
          </label>
          <ProjectCombobox
            id="issuance-project-filter"
            value={projectId}
            onChange={(option) => setProjectId(option?.value ?? "")}
            placeholder="All projects"
            clearable
            className="h-8! min-w-44"
          />
          {canIssueWelfare(user) && (
            <AddWelfareIssuanceDialog
              defaultProjectId={projectId || undefined}
            />
          )}
        </div>
      </div>

      {issuancesQuery.isError ? (
        <LoadError
          error={issuancesQuery.error}
          fallback="We couldn't load the welfare issuances."
          onRetry={() => issuancesQuery.refetch()}
          isRetrying={issuancesQuery.isFetching}
        />
      ) : (
        <Table
          aria-busy={
            issuancesQuery.isPending || issuancesQuery.isPlaceholderData
          }
          className={cn(
            "min-w-[56rem] transition-opacity",
            issuancesQuery.isPlaceholderData && "opacity-60"
          )}
        >
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={storeHeadClassName}>Staff member</TableHead>
              <TableHead className={storeHeadClassName}>Item</TableHead>
              <TableHead className={storeHeadClassName}>Project</TableHead>
              <TableHead className={storeHeadClassName}>Quantity</TableHead>
              <TableHead className={storeHeadClassName}>Issued</TableHead>
              <TableHead className={storeHeadClassName}>Returned</TableHead>
              <TableHead className={storeHeadClassName}>Status</TableHead>
              <TableHead className={storeHeadClassName}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {issuancesQuery.isPending ? (
              skeletonRows.map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={storeCellClassName}>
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
                  No welfare items have been issued yet.
                </TableCell>
              </TableRow>
            ) : (
              issuances.map((issuance) => {
                const staffName =
                  staffById.get(issuance.staffId)?.fullName ??
                  "Former staff member"

                return (
                  <TableRow key={issuance.id}>
                    <TableCell className={`${storeCellClassName} font-medium`}>
                      {staffName}
                    </TableCell>
                    <TableCell className={storeCellClassName}>
                      <p>{issuance.item}</p>
                      <p className="text-xs text-muted-foreground">
                        {issuance.category}
                      </p>
                    </TableCell>
                    <TableCell className={storeCellClassName}>
                      {issuance.projectId}
                    </TableCell>
                    <TableCell className={`${storeCellClassName} tabular-nums`}>
                      {formatNumber(issuance.quantityIssued)}
                    </TableCell>
                    <TableCell
                      className={`${storeCellClassName} whitespace-nowrap tabular-nums`}
                    >
                      <time dateTime={issuance.issuedDate}>
                        {formatDate(issuance.issuedDate)}
                      </time>
                    </TableCell>
                    <TableCell
                      className={`${storeCellClassName} whitespace-nowrap tabular-nums`}
                    >
                      {issuance.returnedDate ? (
                        <>
                          <time dateTime={issuance.returnedDate}>
                            {formatDate(issuance.returnedDate)}
                          </time>
                          {issuance.condition && (
                            <p className="text-xs text-muted-foreground">
                              {issuance.condition}
                            </p>
                          )}
                        </>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className={storeCellClassName}>
                      <Badge
                        variant={
                          issuance.returnedDate ? "outline" : "secondary"
                        }
                        className="h-6"
                      >
                        {issuance.returnedDate ? "Returned" : "Outstanding"}
                      </Badge>
                    </TableCell>
                    <TableCell className={`${storeCellClassName} w-0 py-1.5`}>
                      <div className="flex justify-end">
                        <WelfareIssuanceActions
                          issuance={issuance}
                          staffName={staffName}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
