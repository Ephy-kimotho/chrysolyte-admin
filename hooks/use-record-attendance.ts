import { useMutation, useQueryClient } from "@tanstack/react-query"

import { attendanceQueryKey } from "@/hooks/use-project-attendance"
import { staffDashboardQueryKey } from "@/hooks/use-staff-dashboard"
import * as attendanceApi from "@/lib/api/attendance"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { AttendanceStatus } from "@/lib/types/people"

interface RecordAttendanceOptions {
  staffId: string
  /** For the success message. */
  staffName: string
  projectId: string
  /** ISO date (yyyy-MM-dd). */
  date: string
  status: AttendanceStatus
}

/** Records or updates one staff member's attendance for a project day. */
export function useRecordAttendance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      staffId,
      projectId,
      date,
      status,
    }: RecordAttendanceOptions) =>
      attendanceApi.recordAttendance(staffId, projectId, date, status),
    onSuccess: (_, { staffName, projectId, date }) => {
      notifySuccess("Attendance saved", `${staffName} is marked for ${date}.`)
      void queryClient.invalidateQueries({
        queryKey: [...attendanceQueryKey, projectId, date],
      })
      return queryClient.invalidateQueries({
        queryKey: staffDashboardQueryKey,
      })
    },
    onError: (error, { staffName }) =>
      notifyError(`Couldn't save ${staffName}'s attendance`, error),
  })
}
