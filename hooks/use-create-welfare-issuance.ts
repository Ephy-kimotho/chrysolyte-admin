import { useMutation, useQueryClient } from "@tanstack/react-query"

import { welfareIssuancesQueryKey } from "@/hooks/use-welfare-issuances"
import * as welfareApi from "@/lib/api/welfare"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { CreateWelfareIssuanceFormValues } from "@/lib/types/people"

interface CreateWelfareIssuanceOptions {
  data: CreateWelfareIssuanceFormValues
  /** For the success message. */
  staffName: string
}

/** Issues a welfare item to a staff member. */
export function useCreateWelfareIssuance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data }: CreateWelfareIssuanceOptions) =>
      welfareApi.createWelfareIssuance(data),
    onSuccess: (_, { data, staffName }) => {
      notifySuccess(
        "Welfare item issued",
        `${data.qtyIssued} × ${data.item} to ${staffName}.`
      )
      return queryClient.invalidateQueries({
        queryKey: welfareIssuancesQueryKey,
      })
    },
    onError: (error, { data, staffName }) =>
      notifyError(`Couldn't issue ${data.item} to ${staffName}`, error),
  })
}
