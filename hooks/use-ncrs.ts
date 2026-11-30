import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as safetyApi from "@/lib/api/safety-quality"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { Ncr, NcrFormValues } from "@/lib/types/safety-quality"

/** Prefix shared by every project's NCR query. */
export const allNcrsQueryKey = ["ncrs"] as const

export function ncrsQueryKey(projectId: string) {
  return [...allNcrsQueryKey, projectId] as const
}

/** A project's NCRs, most recently raised first. */
export function useNcrs(projectId: string) {
  return useQuery({
    queryKey: ncrsQueryKey(projectId),
    queryFn: () => safetyApi.listNcrs(projectId),
  })
}

/** Raises an NCR; the API generates its number when none is given. */
export function useCreateNcr(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: NcrFormValues) => safetyApi.createNcr(projectId, data),
    onSuccess: (ncr) => {
      notifySuccess("NCR raised", `${ncr.ncrNumber} is now open.`)
      return queryClient.invalidateQueries({
        queryKey: ncrsQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't raise the NCR", error),
  })
}

interface UpdateNcrOptions {
  ncr: Pick<Ncr, "id" | "ncrNumber">
  data: NcrFormValues
}

export function useUpdateNcr(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ ncr, data }: UpdateNcrOptions) =>
      safetyApi.updateNcr(ncr.id, data),
    onSuccess: (_, { ncr }) => {
      notifySuccess("NCR updated", `${ncr.ncrNumber} has been saved.`)
      return queryClient.invalidateQueries({
        queryKey: ncrsQueryKey(projectId),
      })
    },
    onError: (error, { ncr }) =>
      notifyError(`Couldn't update ${ncr.ncrNumber}`, error),
  })
}

/** Closes an NCR; the API requires a corrective action to be recorded. */
export function useCloseNcr(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ncr: Pick<Ncr, "id" | "ncrNumber">) =>
      safetyApi.closeNcr(ncr.id),
    onSuccess: (_, ncr) => {
      notifySuccess("NCR closed", `${ncr.ncrNumber} is now closed.`)
      return queryClient.invalidateQueries({
        queryKey: ncrsQueryKey(projectId),
      })
    },
    onError: (error, ncr) =>
      notifyError(`Couldn't close ${ncr.ncrNumber}`, error),
  })
}

export function useDeleteNcr(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ncr: Pick<Ncr, "id" | "ncrNumber">) =>
      safetyApi.deleteNcr(ncr.id),
    onSuccess: (_, ncr) => {
      notifySuccess("NCR deleted", `${ncr.ncrNumber} has been removed.`)
      return queryClient.invalidateQueries({
        queryKey: ncrsQueryKey(projectId),
      })
    },
    onError: (error, ncr) =>
      notifyError(`Couldn't delete ${ncr.ncrNumber}`, error),
  })
}
