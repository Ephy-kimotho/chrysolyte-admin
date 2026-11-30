import { keepPreviousData, useQuery } from "@tanstack/react-query"

import * as welfareApi from "@/lib/api/welfare"
import type { WelfareIssuanceFilters } from "@/lib/types/people"

/** Prefix shared by every welfare issuance query, filtered or not. */
export const welfareIssuancesQueryKey = ["welfare-issuances"] as const

/** Welfare issuances, newest first, narrowed by `filters`. */
export function useWelfareIssuances(filters: WelfareIssuanceFilters = {}) {
  return useQuery({
    queryKey: [...welfareIssuancesQueryKey, filters],
    queryFn: () => welfareApi.listWelfareIssuances(filters),
    // Keep showing the last results while a new filter loads.
    placeholderData: keepPreviousData,
  })
}
