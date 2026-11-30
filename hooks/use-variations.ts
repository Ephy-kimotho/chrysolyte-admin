import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as technicalApi from "@/lib/api/technical"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  Variation,
  VariationFormValues,
} from "@/lib/types/technical"

/** Prefix shared by every project's variation register query. */
export const allVariationsQueryKey = ["variations"] as const

export function variationsQueryKey(projectId: string) {
  return [...allVariationsQueryKey, projectId] as const
}

/** A project's variations, most recently raised first. */
export function useVariations(projectId: string) {
  return useQuery({
    queryKey: variationsQueryKey(projectId),
    queryFn: () => technicalApi.listVariations(projectId),
  })
}

/** Raises a variation; the API generates its number when none is given. */
export function useCreateVariation(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: VariationFormValues) =>
      technicalApi.createVariation(projectId, data),
    onSuccess: (variation) => {
      notifySuccess(
        "Variation raised",
        `${variation.variationNumber} is now pending.`
      )
      return queryClient.invalidateQueries({
        queryKey: variationsQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't raise the variation", error),
  })
}

interface UpdateVariationOptions {
  variation: Pick<Variation, "id" | "variationNumber">
  data: VariationFormValues
}

/** Saves changes to a variation that hasn't been decided yet. */
export function useUpdateVariation(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ variation, data }: UpdateVariationOptions) =>
      technicalApi.updateVariation(variation.id, data),
    onSuccess: (_, { variation }) => {
      notifySuccess(
        "Variation updated",
        `${variation.variationNumber} has been saved.`
      )
      return queryClient.invalidateQueries({
        queryKey: variationsQueryKey(projectId),
      })
    },
    onError: (error, { variation }) =>
      notifyError(`Couldn't update ${variation.variationNumber}`, error),
  })
}

interface DecideVariationOptions {
  variation: Pick<Variation, "id" | "variationNumber">
  approved: boolean
}

/** Approves or rejects a pending variation. */
export function useDecideVariation(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ variation, approved }: DecideVariationOptions) =>
      technicalApi.decideVariation(variation.id, approved),
    onSuccess: (_, { variation, approved }) => {
      notifySuccess(
        approved ? "Variation approved" : "Variation rejected",
        `${variation.variationNumber} is now ${approved ? "approved" : "rejected"}.`
      )
      return queryClient.invalidateQueries({
        queryKey: variationsQueryKey(projectId),
      })
    },
    onError: (error, { variation, approved }) =>
      notifyError(
        `Couldn't ${approved ? "approve" : "reject"} ${variation.variationNumber}`,
        error
      ),
  })
}

export function useDeleteVariation(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (variation: Pick<Variation, "id" | "variationNumber">) =>
      technicalApi.deleteVariation(variation.id),
    onSuccess: (_, variation) => {
      notifySuccess(
        "Variation deleted",
        `${variation.variationNumber} has been removed.`
      )
      return queryClient.invalidateQueries({
        queryKey: variationsQueryKey(projectId),
      })
    },
    onError: (error, variation) =>
      notifyError(`Couldn't delete ${variation.variationNumber}`, error),
  })
}
