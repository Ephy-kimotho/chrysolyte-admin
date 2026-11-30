import { useMutation, useQueryClient } from "@tanstack/react-query"

import { wagesQueryKey } from "@/hooks/use-project-wages"
import * as wagesApi from "@/lib/api/wages"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { WageRecord } from "@/lib/types/wages"

interface MarkWagePaidOptions {
  wage: Pick<WageRecord, "id" | "projectId">
  /** For the success message. */
  workerName: string
}

/** Marks a wage record as paid. */
export function useMarkWagePaid() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ wage }: MarkWagePaidOptions) =>
      wagesApi.markWagePaid(wage.id),
    onSuccess: (_, { wage, workerName }) => {
      notifySuccess("Wage marked paid", `${workerName}'s wages are paid.`)
      return queryClient.invalidateQueries({
        queryKey: [...wagesQueryKey, wage.projectId],
      })
    },
    onError: (error, { workerName }) =>
      notifyError(`Couldn't mark ${workerName}'s wages paid`, error),
  })
}
