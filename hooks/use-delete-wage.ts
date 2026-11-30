import { useMutation, useQueryClient } from "@tanstack/react-query"

import { wagesQueryKey } from "@/hooks/use-project-wages"
import * as wagesApi from "@/lib/api/wages"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { WageRecord } from "@/lib/types/wages"

interface DeleteWageOptions {
  wage: Pick<WageRecord, "id" | "projectId" | "weekStart">
  /** For the success message. */
  workerName: string
}

/** Deletes a wage record. */
export function useDeleteWage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ wage }: DeleteWageOptions) => wagesApi.deleteWage(wage.id),
    onSuccess: (_, { wage, workerName }) => {
      notifySuccess(
        "Wage record deleted",
        `${workerName}'s week from ${wage.weekStart} is no longer on record.`
      )
      return queryClient.invalidateQueries({
        queryKey: [...wagesQueryKey, wage.projectId],
      })
    },
    onError: (error, { workerName }) =>
      notifyError(`Couldn't delete ${workerName}'s wages`, error),
  })
}
