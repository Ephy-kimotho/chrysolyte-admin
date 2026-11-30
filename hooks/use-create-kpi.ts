import { useMutation, useQueryClient } from "@tanstack/react-query"

import { staffKpiQueryKey } from "@/hooks/use-staff-kpi"
import * as staffApi from "@/lib/api/staff"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { CreateKpiFormValues } from "@/lib/types/people"

interface CreateKpiOptions {
  staffId: string
  /** For the success message. */
  staffName: string
  data: CreateKpiFormValues
}

/** Records a staff member's KPI review, replacing the same period if it exists. */
export function useCreateKpi() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ staffId, data }: CreateKpiOptions) =>
      staffApi.createKpi(staffId, data),
    onSuccess: (_, { staffId, staffName, data }) => {
      notifySuccess(
        "KPI review saved",
        `${staffName}'s ${data.period} scores are now on record.`
      )
      return queryClient.invalidateQueries({
        queryKey: staffKpiQueryKey(staffId),
      })
    },
    onError: (error, { staffName }) =>
      notifyError(`Couldn't save ${staffName}'s KPI review`, error),
  })
}
