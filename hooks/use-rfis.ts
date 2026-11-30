import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as technicalApi from "@/lib/api/technical"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  Rfi,
  RfiFormValues,
  RfiResponseFormValues,
} from "@/lib/types/technical"

/** Prefix shared by every project's RFI register query. */
export const allRfisQueryKey = ["rfis"] as const

export function rfisQueryKey(projectId: string) {
  return [...allRfisQueryKey, projectId] as const
}

/** A project's RFIs, open ones first. */
export function useRfis(projectId: string) {
  return useQuery({
    queryKey: rfisQueryKey(projectId),
    queryFn: () => technicalApi.listRfis(projectId),
  })
}

/** Raises an RFI; the API generates its number when none is given. */
export function useCreateRfi(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: RfiFormValues) =>
      technicalApi.createRfi(projectId, data),
    onSuccess: (rfi) => {
      notifySuccess("RFI raised", `${rfi.rfiNumber} is now open.`)
      return queryClient.invalidateQueries({
        queryKey: rfisQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't raise the RFI", error),
  })
}

interface UpdateRfiOptions {
  rfi: Pick<Rfi, "id" | "rfiNumber">
  data: RfiFormValues
}

/** Saves changes to an open RFI. */
export function useUpdateRfi(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rfi, data }: UpdateRfiOptions) =>
      technicalApi.updateRfi(rfi.id, data),
    onSuccess: (_, { rfi }) => {
      notifySuccess("RFI updated", `${rfi.rfiNumber} has been saved.`)
      return queryClient.invalidateQueries({
        queryKey: rfisQueryKey(projectId),
      })
    },
    onError: (error, { rfi }) =>
      notifyError(`Couldn't update ${rfi.rfiNumber}`, error),
  })
}

interface RespondRfiOptions {
  rfi: Pick<Rfi, "id" | "rfiNumber">
  data: RfiResponseFormValues
}

/** Records an RFI's answer and moves it to `Responded`. */
export function useRespondRfi(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ rfi, data }: RespondRfiOptions) =>
      technicalApi.respondRfi(rfi.id, data),
    onSuccess: (_, { rfi }) => {
      notifySuccess("RFI responded", `${rfi.rfiNumber} now has an answer.`)
      return queryClient.invalidateQueries({
        queryKey: rfisQueryKey(projectId),
      })
    },
    onError: (error, { rfi }) =>
      notifyError(`Couldn't respond to ${rfi.rfiNumber}`, error),
  })
}

/** Closes a responded RFI. */
export function useCloseRfi(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (rfi: Pick<Rfi, "id" | "rfiNumber">) =>
      technicalApi.closeRfi(rfi.id),
    onSuccess: (_, rfi) => {
      notifySuccess("RFI closed", `${rfi.rfiNumber} is no longer open.`)
      return queryClient.invalidateQueries({
        queryKey: rfisQueryKey(projectId),
      })
    },
    onError: (error, rfi) =>
      notifyError(`Couldn't close ${rfi.rfiNumber}`, error),
  })
}

export function useDeleteRfi(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (rfi: Pick<Rfi, "id" | "rfiNumber">) =>
      technicalApi.deleteRfi(rfi.id),
    onSuccess: (_, rfi) => {
      notifySuccess("RFI deleted", `${rfi.rfiNumber} has been removed.`)
      return queryClient.invalidateQueries({
        queryKey: rfisQueryKey(projectId),
      })
    },
    onError: (error, rfi) =>
      notifyError(`Couldn't delete ${rfi.rfiNumber}`, error),
  })
}
