import { useMutation, useQueryClient } from "@tanstack/react-query"

import { welfareIssuancesQueryKey } from "@/hooks/use-welfare-issuances"
import * as welfareApi from "@/lib/api/welfare"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  ReturnWelfareIssuanceFormValues,
  WelfareIssuance,
} from "@/lib/types/people"

interface ReturnWelfareIssuanceOptions {
  issuance: Pick<WelfareIssuance, "id" | "item">
  /** For the success message. */
  staffName: string
  data: ReturnWelfareIssuanceFormValues
}

/** Records that an issued welfare item has been returned. */
export function useReturnWelfareIssuance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ issuance, data }: ReturnWelfareIssuanceOptions) =>
      welfareApi.returnWelfareIssuance(issuance.id, data),
    onSuccess: (_, { issuance, staffName }) => {
      notifySuccess(
        "Welfare item returned",
        `${issuance.item} from ${staffName} is back on record.`
      )
      return queryClient.invalidateQueries({
        queryKey: welfareIssuancesQueryKey,
      })
    },
    onError: (error, { issuance }) =>
      notifyError(`Couldn't record the return of ${issuance.item}`, error),
  })
}
