import { useQuery } from "@tanstack/react-query"

import * as wagesApi from "@/lib/api/wages"

/** Prefix shared by every project's wages query. */
export const wagesQueryKey = ["wages"] as const

/** A project's wage records, latest week first. */
export function useProjectWages(projectId: string) {
  return useQuery({
    queryKey: [...wagesQueryKey, projectId],
    queryFn: () => wagesApi.listProjectWages(projectId),
  })
}
