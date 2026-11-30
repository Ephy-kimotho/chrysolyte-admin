import { useMutation, useQueryClient } from "@tanstack/react-query"

import { welfareConsumptionQueryKey } from "@/hooks/use-welfare-consumption"
import * as welfareApi from "@/lib/api/welfare"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { CreateWelfareConsumptionFormValues } from "@/lib/types/people"

interface CreateWelfareConsumptionOptions {
  data: CreateWelfareConsumptionFormValues
}

/** Adds an entry to the welfare consumption log. */
export function useCreateWelfareConsumption() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data }: CreateWelfareConsumptionOptions) =>
      welfareApi.createWelfareConsumption(data),
    onSuccess: (_, { data }) => {
      notifySuccess(
        "Consumption logged",
        `${data.qtyConsumed} × ${data.item} for ${data.workerCount} workers.`
      )
      return queryClient.invalidateQueries({
        queryKey: welfareConsumptionQueryKey,
      })
    },
    onError: (error, { data }) =>
      notifyError(`Couldn't log ${data.item} consumption`, error),
  })
}
