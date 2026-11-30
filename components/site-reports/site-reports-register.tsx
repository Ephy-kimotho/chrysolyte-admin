"use client"

import { useMemo, useState } from "react"

import { LoadError } from "@/components/load-error"
import { AddSiteReportDialog } from "@/components/site-reports/add-site-report-dialog"
import { SiteReportActions } from "@/components/site-reports/site-report-actions"
import {
  SiteReportStatusBadge,
  SiteReportVisibilityBadge,
} from "@/components/site-reports/site-report-badges"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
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
import { useSiteReports } from "@/hooks/use-site-reports"
import { useStaffNames } from "@/hooks/use-staff-names"
import { formatDate } from "@/lib/format"
import {
  siteReportStatuses,
  siteReportStatusLabels,
  siteReportVisibilities,
  siteReportVisibilityLabels,
} from "@/lib/types/site-reports"
import { useAuth } from "@/providers/auth-provider"

const columnCount = 6
const allOption = "all"

type SiteReportsRegisterProps = {
  projectId: string
  titleId?: string
  title?: string
  /** Shown before the filters and add button, e.g. a project picker. */
  controls?: React.ReactNode
}

/** A project's site reports, with filters and the workflow actions. */
export function SiteReportsRegister({
  projectId,
  titleId = "site-reports-heading",
  title = "Site report register",
  controls,
}: SiteReportsRegisterProps) {
  const reportsQuery = useSiteReports(projectId)
  const staffNames = useStaffNames()
  const { hasPermission } = useAuth()
  const [statusFilter, setStatusFilter] = useState<string>(allOption)
  const [visibilityFilter, setVisibilityFilter] = useState<string>(allOption)
  const reports = useMemo(() => reportsQuery.data ?? [], [reportsQuery.data])

  const filteredReports = useMemo(
    () =>
      reports.filter(
        (report) =>
          (statusFilter === allOption ||
            report.approvalStatus === statusFilter) &&
          (visibilityFilter === allOption ||
            report.visibility === visibilityFilter)
      ),
    [reports, statusFilter, visibilityFilter]
  )

  let emptyMessage = "No site reports for this project yet."
  if (reports.length > 0) emptyMessage = "No reports match these filters."

  return (
    <TableCard
      titleId={titleId}
      title={title}
      titleClassName="text-xl text-heading"
      action={
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {controls}
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger
              aria-label="Filter by status"
              className="h-8 rounded-xl"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={allOption}>All statuses</SelectItem>
              {siteReportStatuses.map((status) => (
                <SelectItem key={status} value={status}>
                  {siteReportStatusLabels[status]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={visibilityFilter} onValueChange={setVisibilityFilter}>
            <SelectTrigger
              aria-label="Filter by visibility"
              className="h-8 rounded-xl"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value={allOption}>All visibility</SelectItem>
              {siteReportVisibilities.map((visibility) => (
                <SelectItem key={visibility} value={visibility}>
                  {siteReportVisibilityLabels[visibility]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasPermission("reports:create") && (
            <AddSiteReportDialog projectId={projectId} />
          )}
        </div>
      }
    >
      {reportsQuery.isError ? (
        <LoadError
          error={reportsQuery.error}
          fallback="We couldn't load the site reports."
          onRetry={() => reportsQuery.refetch()}
          isRetrying={reportsQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[52rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Date</TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={tableHeadClassName}>Visibility</TableHead>
              <TableHead className={tableHeadClassName}>Weather</TableHead>
              <TableHead className={tableHeadClassName}>Prepared by</TableHead>
              <TableHead className={`${tableHeadClassName} w-12`}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {reportsQuery.isPending ? (
              [0, 1].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : filteredReports.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : (
              filteredReports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className={`${tableCellClassName} tabular-nums`}>
                    <time dateTime={report.reportDate}>
                      {formatDate(report.reportDate)}
                    </time>
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <SiteReportStatusBadge status={report.approvalStatus} />
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    <SiteReportVisibilityBadge visibility={report.visibility} />
                  </TableCell>
                  <TableCell className={`${tableCellClassName} min-w-48`}>
                    <span className="line-clamp-2">
                      {report.weather ?? "—"}
                    </span>
                  </TableCell>
                  <TableCell className={tableCellClassName}>
                    {staffNames.get(report.preparedBy) ?? "—"}
                  </TableCell>
                  <TableCell
                    className={`${tableCellClassName} py-2 text-right`}
                  >
                    <SiteReportActions report={report} />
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
