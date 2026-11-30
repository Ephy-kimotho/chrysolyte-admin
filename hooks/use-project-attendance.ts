import { useQuery } from "@tanstack/react-query"

import * as attendanceApi from "@/lib/api/attendance"

/** Prefix shared by every project's attendance queries. */
export const attendanceQueryKey = ["attendance"] as const

/** A project's attendance for one day. */
export function useProjectAttendance(projectId: string, date: string) {
  return useQuery({
    queryKey: [...attendanceQueryKey, projectId, date],
    queryFn: () => attendanceApi.listAttendance(projectId, date),
  })
}
