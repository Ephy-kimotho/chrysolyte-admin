import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as safetyApi from "@/lib/api/safety-quality"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  Inspection,
  InspectionFormValues,
} from "@/lib/types/safety-quality"

/** Prefix shared by every project's inspection query. */
export const allInspectionsQueryKey = ["inspections"] as const

export function inspectionsQueryKey(projectId: string) {
  return [...allInspectionsQueryKey, projectId] as const
}

/** A project's inspections, most recent first. */
export function useInspections(projectId: string) {
  return useQuery({
    queryKey: inspectionsQueryKey(projectId),
    queryFn: () => safetyApi.listInspections(projectId),
  })
}

export function useCreateInspection(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: InspectionFormValues) =>
      safetyApi.createInspection(projectId, data),
    onSuccess: (inspection) => {
      notifySuccess(
        "Inspection recorded",
        `The ${inspection.inspectionType} inspection is on record.`
      )
      return queryClient.invalidateQueries({
        queryKey: inspectionsQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't record the inspection", error),
  })
}

interface UpdateInspectionOptions {
  inspection: Pick<Inspection, "id" | "inspectionType" | "inspectionDate">
  data: InspectionFormValues
}

export function useUpdateInspection(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ inspection, data }: UpdateInspectionOptions) =>
      safetyApi.updateInspection(inspection.id, data),
    onSuccess: (_, { inspection }) => {
      notifySuccess(
        "Inspection updated",
        `The ${inspection.inspectionType} inspection has been saved.`
      )
      return queryClient.invalidateQueries({
        queryKey: inspectionsQueryKey(projectId),
      })
    },
    onError: (error, { inspection }) =>
      notifyError(
        `Couldn't update the ${inspection.inspectionType} inspection`,
        error
      ),
  })
}

export function useDeleteInspection(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (
      inspection: Pick<Inspection, "id" | "inspectionType" | "inspectionDate">
    ) => safetyApi.deleteInspection(inspection.id),
    onSuccess: (_, inspection) => {
      notifySuccess(
        "Inspection deleted",
        `The ${inspection.inspectionType} inspection has been removed.`
      )
      return queryClient.invalidateQueries({
        queryKey: inspectionsQueryKey(projectId),
      })
    },
    onError: (error, inspection) =>
      notifyError(
        `Couldn't delete the ${inspection.inspectionType} inspection`,
        error
      ),
  })
}
