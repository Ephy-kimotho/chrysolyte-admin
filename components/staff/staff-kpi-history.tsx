import { format, parseISO } from "date-fns"

import { AddKpiDialog } from "@/components/staff/add-kpi-dialog"
import { tableCellClassName, tableHeadClassName } from "@/components/table-card"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useStaffKpi } from "@/hooks/use-staff-kpi"
import { getErrorMessage } from "@/lib/api/errors"
import { formatShortDateTime } from "@/lib/format"
import { canRecordKpi } from "@/lib/permissions"
import type { KpiScore } from "@/lib/types/people"
import { useAuth } from "@/providers/auth-provider"

const scoreFields = [
  { key: "attendanceScore", label: "Attendance" },
  { key: "productivity", label: "Productivity" },
  { key: "quality", label: "Quality" },
  { key: "timeliness", label: "Timeliness" },
  { key: "reliability", label: "Reliability" },
  { key: "safetyCompliance", label: "Safety compliance" },
  { key: "teamwork", label: "Teamwork" },
  { key: "initiative", label: "Initiative" },
  { key: "clientConduct", label: "Client conduct" },
] as const

function periodLabel(period: string) {
  const date = parseISO(period)
  return Number.isNaN(date.getTime()) ? period : format(date, "MMMM yyyy")
}

function ScoreGrid({ review }: { review: KpiScore }) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-3">
      {scoreFields.map((score) => (
        <li key={score.key} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span>{score.label}</span>
            <span className="font-semibold tabular-nums">
              {review[score.key]}
            </span>
          </div>
          <Progress
            value={review[score.key]}
            aria-label={`${score.label} score`}
            className="h-1.5 [&>[data-slot=progress-indicator]]:bg-chart-1"
          />
        </li>
      ))}
    </ul>
  )
}

type StaffKpiHistoryProps = {
  staffId: string
  staffName: string
}

/** The staff member's KPI reviews, with the latest breakdown first. */
export function StaffKpiHistory({ staffId, staffName }: StaffKpiHistoryProps) {
  const kpiQuery = useStaffKpi(staffId)
  const { user } = useAuth()
  const reviews = kpiQuery.data ?? []
  const latest = reviews[0]
  const previous = reviews.slice(1)

  let content: React.ReactNode

  if (kpiQuery.isPending) {
    content = (
      <div aria-busy="true" className="flex flex-col gap-3">
        <p role="status" className="sr-only">
          Loading KPI reviews…
        </p>
        <Skeleton className="h-16 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
    )
  } else if (kpiQuery.isError) {
    content = (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p className="text-sm text-destructive">
          {getErrorMessage(kpiQuery.error, "We couldn't load the KPI reviews.")}
        </p>
        <Button
          variant="outline"
          onClick={() => kpiQuery.refetch()}
          disabled={kpiQuery.isFetching}
          className="h-9 rounded-full px-4"
        >
          {kpiQuery.isFetching ? "Retrying…" : "Try again"}
        </Button>
      </div>
    )
  } else if (!latest) {
    content = (
      <p className="text-sm text-muted-foreground">
        Not rated yet. Scores appear here after {staffName}&apos;s first review.
      </p>
    )
  } else {
    content = (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="flex shrink-0 flex-col gap-1 sm:w-36">
            <p className="font-heading text-4xl font-bold text-heading tabular-nums">
              {latest.compositeScore}%
            </p>
            <p className="text-sm text-muted-foreground">
              KPI efficiency · {periodLabel(latest.period)}
            </p>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <ScoreGrid review={latest} />
            {latest.notes && (
              <p className="rounded-xl bg-muted px-3.5 py-2.5 text-sm break-words text-muted-foreground">
                {latest.notes}
              </p>
            )}
          </div>
        </div>

        {previous.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="text-sm font-semibold text-heading">
              Previous reviews
            </h3>
            <Table className="min-w-[34rem]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className={tableHeadClassName}>Period</TableHead>
                  <TableHead className={tableHeadClassName}>
                    Composite
                  </TableHead>
                  <TableHead className={tableHeadClassName}>Notes</TableHead>
                  <TableHead className={tableHeadClassName}>Recorded</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {previous.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell className={tableCellClassName}>
                      {periodLabel(review.period)}
                    </TableCell>
                    <TableCell className={`${tableCellClassName} tabular-nums`}>
                      {review.compositeScore}%
                    </TableCell>
                    <TableCell className={tableCellClassName}>
                      {review.notes || "—"}
                    </TableCell>
                    <TableCell
                      className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
                    >
                      {formatShortDateTime(review.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    )
  }

  return (
    <Card className="rounded-2xl">
      <CardHeader className="gap-1 px-5">
        <CardTitle className="text-base font-bold text-heading">
          KPI performance
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Each score is out of 100. Efficiency is the average of all nine.
        </p>
        {canRecordKpi(user) && (
          <CardAction className="self-center">
            <AddKpiDialog staffId={staffId} staffName={staffName} />
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="px-5">{content}</CardContent>
    </Card>
  )
}
