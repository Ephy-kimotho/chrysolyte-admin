import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as safetyApi from "@/lib/api/safety-quality"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  PpeFormValues,
  PpeIssuance,
} from "@/lib/types/safety-quality"

/** Prefix shared by every project's PPE issuance query. */
export const allPpeQueryKey = ["ppe"] as const

export function ppeQueryKey(projectId: string) {
  return [...allPpeQueryKey, projectId] as const
}

/** A project's PPE issuances, most recently issued first. */
export function usePpe(projectId: string) {
  return useQuery({
    queryKey: ppeQueryKey(projectId),
    queryFn: () => safetyApi.listPpe(projectId),
  })
}

export function useCreatePpe(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: PpeFormValues) => safetyApi.createPpe(projectId, data),
    onSuccess: (_, data) => {
      notifySuccess("PPE issued", `${data.item} was recorded.`)
      return queryClient.invalidateQueries({
        queryKey: ppeQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't record the PPE issuance", error),
  })
}

interface UpdatePpeOptions {
  ppe: Pick<PpeIssuance, "id" | "item">
  data: PpeFormValues
}

export function useUpdatePpe(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ ppe, data }: UpdatePpeOptions) =>
      safetyApi.updatePpe(ppe.id, data),
    onSuccess: (_, { ppe }) => {
      notifySuccess("PPE updated", `${ppe.item} has been saved.`)
      return queryClient.invalidateQueries({
        queryKey: ppeQueryKey(projectId),
      })
    },
    onError: (error, { ppe }) =>
      notifyError(`Couldn't update ${ppe.item}`, error),
  })
}

/** Marks an outstanding issuance as returned today. */
export function useReturnPpe(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ppe: Pick<PpeIssuance, "id" | "item">) =>
      safetyApi.returnPpe(ppe.id),
    onSuccess: (_, ppe) => {
      notifySuccess("PPE returned", `${ppe.item} is no longer outstanding.`)
      return queryClient.invalidateQueries({
        queryKey: ppeQueryKey(projectId),
      })
    },
    onError: (error, ppe) =>
      notifyError(`Couldn't return ${ppe.item}`, error),
  })
}

export function useDeletePpe(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (ppe: Pick<PpeIssuance, "id" | "item">) =>
      safetyApi.deletePpe(ppe.id),
    onSuccess: (_, ppe) => {
      notifySuccess("PPE record deleted", `${ppe.item} has been removed.`)
      return queryClient.invalidateQueries({
        queryKey: ppeQueryKey(projectId),
      })
    },
    onError: (error, ppe) =>
      notifyError(`Couldn't delete ${ppe.item}`, error),
  })
}
