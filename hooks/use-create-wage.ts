import { useMutation, useQueryClient } from "@tanstack/react-query"

import { wagesQueryKey } from "@/hooks/use-project-wages"
import * as wagesApi from "@/lib/api/wages"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { CreateWageFormValues } from "@/lib/types/wages"

interface CreateWageOptions {
  projectId: string
  /** For the success message. */
  workerName: string
  data: CreateWageFormValues
}

/** Adds or updates a worker's wage record for a week. */
export function useCreateWage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ projectId, data }: CreateWageOptions) =>
      wagesApi.createWage(projectId, data),
    onSuccess: (_, { projectId, workerName, data }) => {
      notifySuccess(
        "Wage record saved",
        `${workerName}'s week from ${data.weekStart} is now on record.`
      )
      return queryClient.invalidateQueries({
        queryKey: [...wagesQueryKey, projectId],
      })
    },
    onError: (error, { workerName }) =>
      notifyError(`Couldn't save ${workerName}'s wages`, error),
  })
}
