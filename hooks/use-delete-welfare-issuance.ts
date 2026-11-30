import { useMutation, useQueryClient } from "@tanstack/react-query"

import { welfareIssuancesQueryKey } from "@/hooks/use-welfare-issuances"
import * as welfareApi from "@/lib/api/welfare"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { WelfareIssuance } from "@/lib/types/people"

interface DeleteWelfareIssuanceOptions {
  issuance: Pick<WelfareIssuance, "id" | "item">
}

/** Deletes a welfare issuance. */
export function useDeleteWelfareIssuance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ issuance }: DeleteWelfareIssuanceOptions) =>
      welfareApi.deleteWelfareIssuance(issuance.id),
    onSuccess: (_, { issuance }) => {
      notifySuccess(
        "Issuance deleted",
        `${issuance.item} is no longer on the issuance record.`
      )
      return queryClient.invalidateQueries({
        queryKey: welfareIssuancesQueryKey,
      })
    },
    onError: (error, { issuance }) =>
      notifyError(`Couldn't delete the ${issuance.item} issuance`, error),
  })
}
