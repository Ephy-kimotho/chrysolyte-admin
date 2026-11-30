import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as safetyApi from "@/lib/api/safety-quality"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  Incident,
  IncidentFormValues,
} from "@/lib/types/safety-quality"

/** Prefix shared by every project's incident query. */
export const allIncidentsQueryKey = ["incidents"] as const

export function incidentsQueryKey(projectId: string) {
  return [...allIncidentsQueryKey, projectId] as const
}

/** A project's incidents, most recent first. */
export function useIncidents(projectId: string) {
  return useQuery({
    queryKey: incidentsQueryKey(projectId),
    queryFn: () => safetyApi.listIncidents(projectId),
  })
}

export function useCreateIncident(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: IncidentFormValues) =>
      safetyApi.createIncident(projectId, data),
    onSuccess: (incident) => {
      notifySuccess(
        "Incident reported",
        `${incident.type === "NearMiss" ? "Near miss" : incident.type} recorded for ${incident.incidentDate}.`
      )
      return queryClient.invalidateQueries({
        queryKey: incidentsQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't report the incident", error),
  })
}

interface UpdateIncidentOptions {
  incident: Pick<Incident, "id" | "type" | "incidentDate">
  data: IncidentFormValues
}

export function useUpdateIncident(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ incident, data }: UpdateIncidentOptions) =>
      safetyApi.updateIncident(incident.id, data),
    onSuccess: (_, { incident }) => {
      notifySuccess(
        "Incident updated",
        `The ${incident.incidentDate} incident has been saved.`
      )
      return queryClient.invalidateQueries({
        queryKey: incidentsQueryKey(projectId),
      })
    },
    onError: (error, { incident }) =>
      notifyError(
        `Couldn't update the ${incident.incidentDate} incident`,
        error
      ),
  })
}

interface CloseIncidentOptions {
  incident: Pick<Incident, "id" | "incidentDate">
  action: string
}

/** Closes an incident, recording the corrective action when one is given. */
export function useCloseIncident(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ incident, action }: CloseIncidentOptions) =>
      safetyApi.closeIncident(incident.id, action),
    onSuccess: (_, { incident }) => {
      notifySuccess(
        "Incident closed",
        `The ${incident.incidentDate} incident is no longer open.`
      )
      return queryClient.invalidateQueries({
        queryKey: incidentsQueryKey(projectId),
      })
    },
    onError: (error, { incident }) =>
      notifyError(`Couldn't close the ${incident.incidentDate} incident`, error),
  })
}

export function useDeleteIncident(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (incident: Pick<Incident, "id" | "incidentDate">) =>
      safetyApi.deleteIncident(incident.id),
    onSuccess: (_, incident) => {
      notifySuccess(
        "Incident deleted",
        `The ${incident.incidentDate} incident has been removed.`
      )
      return queryClient.invalidateQueries({
        queryKey: incidentsQueryKey(projectId),
      })
    },
    onError: (error, incident) =>
      notifyError(`Couldn't delete the ${incident.incidentDate} incident`, error),
  })
}
