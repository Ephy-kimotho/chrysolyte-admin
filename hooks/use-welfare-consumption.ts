import { keepPreviousData, useQuery } from "@tanstack/react-query"

import * as welfareApi from "@/lib/api/welfare"
import type { WelfareConsumptionFilters } from "@/lib/types/people"

/** Prefix shared by every welfare consumption query, filtered or not. */
export const welfareConsumptionQueryKey = ["welfare-consumption"] as const

/** Welfare consumption entries, newest day first, narrowed by `filters`. */
export function useWelfareConsumption(filters: WelfareConsumptionFilters = {}) {
  return useQuery({
    queryKey: [...welfareConsumptionQueryKey, filters],
    queryFn: () => welfareApi.listWelfareConsumption(filters),
    placeholderData: keepPreviousData,
  })
}
