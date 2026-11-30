"use client"

import { useMemo, useState } from "react"
import { format, parseISO } from "date-fns"

import { DatePicker } from "@/components/date-picker"
import { LoadError } from "@/components/load-error"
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
import { useProjectAssignments } from "@/hooks/use-project-assignments"
import { useProjectAttendance } from "@/hooks/use-project-attendance"
import { useRecordAttendance } from "@/hooks/use-record-attendance"
import { formatShortDateTime } from "@/lib/format"
import { canRecordAttendance } from "@/lib/permissions"
import {
  attendanceStatusLabels,
  attendanceStatuses,
  type AttendanceRecord,
  type AttendanceStatus,
} from "@/lib/types/people"
import { useAuth } from "@/providers/auth-provider"

const columnCount = 5

function toAttendanceStatus(value: string | undefined): AttendanceStatus | "" {
  return attendanceStatuses.find((status) => status === value) ?? ""
}

function attendanceStatusLabel(value: string | undefined) {
  const status = toAttendanceStatus(value)
  return status ? attendanceStatusLabels[status] : "Not recorded"
}

type AttendanceRowProps = {
  projectId: string
  date: string
  staffId: string
  staffName: string
  staffRole: string
  record: AttendanceRecord | undefined
  canRecord: boolean
}

function AttendanceRow({
  projectId,
  date,
  staffId,
  staffName,
  staffRole,
  record,
  canRecord,
}: AttendanceRowProps) {
  const [status, setStatus] = useState<AttendanceStatus | "">(
    toAttendanceStatus(record?.status)
  )
  const recordAttendance = useRecordAttendance()

  const hasChanged = status !== "" && status !== record?.status

  function handleSave() {
    if (!status) return
    recordAttendance.mutate({
      staffId,
      staffName,
      projectId,
      date,
      status,
    })
  }

  return (
    <TableRow>
      <TableCell className={`${tableCellClassName} font-medium`}>
        {staffName}
      </TableCell>
      <TableCell className={tableCellClassName}>{staffRole}</TableCell>
      <TableCell className={tableCellClassName}>
        {canRecord ? (
          <Select
            value={status}
            onValueChange={(value) => setStatus(value as AttendanceStatus)}
          >
            <SelectTrigger
              aria-label={`Attendance status for ${staffName}`}
              className="h-9! w-40 rounded-xl bg-background/60 px-3"
            >
              <SelectValue placeholder="Not recorded" />
            </SelectTrigger>
            <SelectContent position="popper">
              {attendanceStatuses.map((option) => (
                <SelectItem key={option} value={option}>
                  {attendanceStatusLabels[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          attendanceStatusLabel(record?.status)
        )}
      </TableCell>
      <TableCell
        className={`${tableCellClassName} whitespace-nowrap tabular-nums`}
      >
        {record ? (
          <time dateTime={record.createdAt}>
            {formatShortDateTime(record.createdAt)}
          </time>
        ) : (
          "—"
        )}
      </TableCell>
      <TableCell className={`${tableCellClassName} w-0`}>
        {canRecord && (
          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={handleSave}
              disabled={!hasChanged || recordAttendance.isPending}
              className="h-8 rounded-lg px-3 text-xs font-semibold"
            >
              {recordAttendance.isPending ? "Saving…" : "Save"}
            </Button>
          </div>
        )}
      </TableCell>
    </TableRow>
  )
}

type AttendanceSheetProps = {
  projectId: string
  projectName?: string
}

/**
 * A project's attendance for one day, one row per assigned staff member.
 * Saving a status creates or updates that staff member's record.
 */
export function AttendanceSheet({
  projectId,
  projectName,
}: AttendanceSheetProps) {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const assignmentsQuery = useProjectAssignments(projectId)
  const attendanceQuery = useProjectAttendance(projectId, date)
  const { user } = useAuth()
  const canRecord = canRecordAttendance(user)
  const isSaturday = parseISO(date).getDay() === 6

  const recordsByStaff = useMemo(() => {
    return new Map(
      (attendanceQuery.data ?? []).map((record) => [record.staffId, record])
    )
  }, [attendanceQuery.data])

  const assignments = assignmentsQuery.data ?? []
  const title = projectName ? `${projectName} attendance` : "Daily attendance"

  return (
    <TableCard
      titleId={`attendance-${projectId}`}
      title={title}
      titleClassName="pt-2 text-lg"
      action={
        <div className="flex items-center gap-2">
          <label htmlFor="attendance-date" className="sr-only">
            Attendance date
          </label>
          <DatePicker
            id="attendance-date"
            value={date}
            onChange={setDate}
            maxDate={new Date()}
            className="h-8! w-44"
          />
        </div>
      }
    >
      {isSaturday ? (
        <p className="rounded-xl bg-muted px-3.5 py-3 text-sm text-muted-foreground">
          Saturday is Sabbath, so no attendance can be recorded for this day.
          Choose another date.
        </p>
      ) : assignmentsQuery.isError ? (
        <LoadError
          error={assignmentsQuery.error}
          fallback="We couldn't load the assigned staff."
          onRetry={() => assignmentsQuery.refetch()}
          isRetrying={assignmentsQuery.isFetching}
        />
      ) : attendanceQuery.isError ? (
        <LoadError
          error={attendanceQuery.error}
          fallback="We couldn't load the attendance for this day."
          onRetry={() => attendanceQuery.refetch()}
          isRetrying={attendanceQuery.isFetching}
        />
      ) : (
        <Table className="min-w-[42rem]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={tableHeadClassName}>Staff member</TableHead>
              <TableHead className={tableHeadClassName}>Role</TableHead>
              <TableHead className={tableHeadClassName}>Status</TableHead>
              <TableHead className={tableHeadClassName}>Recorded</TableHead>
              <TableHead className={tableHeadClassName}>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="[&_tr:last-child]:border-b">
            {assignmentsQuery.isPending || attendanceQuery.isPending ? (
              [0, 1, 2].map((row) => (
                <TableRow key={row} className="hover:bg-transparent">
                  {Array.from({ length: columnCount }, (_, cell) => (
                    <TableCell key={cell} className={tableCellClassName}>
                      <Skeleton className="h-4 w-20" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : assignments.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columnCount}
                  className="px-2.5 py-8 text-center text-muted-foreground"
                >
                  No staff are assigned to this project yet.
                </TableCell>
              </TableRow>
            ) : (
              assignments.map((assignment) => (
                <AttendanceRow
                  // Remount when the day, saved record or its status changes,
                  // so the select shows what the API last saved.
                  key={`${assignment.staffId}:${date}:${recordsByStaff.get(assignment.staffId)?.id ?? "new"}:${recordsByStaff.get(assignment.staffId)?.status ?? "none"}`}
                  projectId={projectId}
                  date={date}
                  staffId={assignment.staffId}
                  staffName={assignment.staffName}
                  staffRole={assignment.staffRole}
                  record={recordsByStaff.get(assignment.staffId)}
                  canRecord={canRecord}
                />
              ))
            )}
          </TableBody>
        </Table>
      )}
      <p className="text-xs text-muted-foreground">
        Only staff assigned to this project are listed.
      </p>
    </TableCard>
  )
}
