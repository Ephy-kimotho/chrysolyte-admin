import { useQuery } from "@tanstack/react-query"

import { staffQueryKey } from "@/hooks/use-staff"
import * as staffApi from "@/lib/api/staff"

/** The KPI reviews for one staff member; under the staff key. */
export function staffKpiQueryKey(staffId: string) {
  return [...staffQueryKey, "kpi", staffId] as const
}

/** A staff member's KPI reviews, newest period first. */
export function useStaffKpi(staffId: string) {
  return useQuery({
    queryKey: staffKpiQueryKey(staffId),
    queryFn: () => staffApi.listStaffKpi(staffId),
  })
}
