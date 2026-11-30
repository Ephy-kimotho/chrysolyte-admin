import { useMutation, useQueryClient } from "@tanstack/react-query"

import { welfareConsumptionQueryKey } from "@/hooks/use-welfare-consumption"
import * as welfareApi from "@/lib/api/welfare"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { WelfareConsumption } from "@/lib/types/people"

interface DeleteWelfareConsumptionOptions {
  consumption: Pick<WelfareConsumption, "id" | "item" | "logDate">
}

/** Deletes an entry from the welfare consumption log. */
export function useDeleteWelfareConsumption() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ consumption }: DeleteWelfareConsumptionOptions) =>
      welfareApi.deleteWelfareConsumption(consumption.id),
    onSuccess: (_, { consumption }) => {
      notifySuccess(
        "Consumption entry deleted",
        `${consumption.item} on ${consumption.logDate} is no longer on record.`
      )
      return queryClient.invalidateQueries({
        queryKey: welfareConsumptionQueryKey,
      })
    },
    onError: (error, { consumption }) =>
      notifyError(`Couldn't delete the ${consumption.item} entry`, error),
  })
}
