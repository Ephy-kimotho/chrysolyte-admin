import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as safetyApi from "@/lib/api/safety-quality"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  ToolboxTalk,
  ToolboxTalkFormValues,
} from "@/lib/types/safety-quality"

/** Prefix shared by every project's toolbox talk query. */
export const allToolboxTalksQueryKey = ["toolbox-talks"] as const

export function toolboxTalksQueryKey(projectId: string) {
  return [...allToolboxTalksQueryKey, projectId] as const
}

/** A project's toolbox talks, most recent first. */
export function useToolboxTalks(projectId: string) {
  return useQuery({
    queryKey: toolboxTalksQueryKey(projectId),
    queryFn: () => safetyApi.listToolboxTalks(projectId),
  })
}

export function useCreateToolboxTalk(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: ToolboxTalkFormValues) =>
      safetyApi.createToolboxTalk(projectId, data),
    onSuccess: (talk) => {
      notifySuccess("Toolbox talk recorded", `${talk.topic} was logged.`)
      return queryClient.invalidateQueries({
        queryKey: toolboxTalksQueryKey(projectId),
      })
    },
    onError: (error) => notifyError("Couldn't record the toolbox talk", error),
  })
}

interface UpdateToolboxTalkOptions {
  talk: Pick<ToolboxTalk, "id" | "topic">
  data: ToolboxTalkFormValues
}

export function useUpdateToolboxTalk(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ talk, data }: UpdateToolboxTalkOptions) =>
      safetyApi.updateToolboxTalk(talk.id, data),
    onSuccess: (_, { talk }) => {
      notifySuccess("Toolbox talk updated", `${talk.topic} has been saved.`)
      return queryClient.invalidateQueries({
        queryKey: toolboxTalksQueryKey(projectId),
      })
    },
    onError: (error, { talk }) =>
      notifyError(`Couldn't update ${talk.topic}`, error),
  })
}

export function useDeleteToolboxTalk(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (talk: Pick<ToolboxTalk, "id" | "topic">) =>
      safetyApi.deleteToolboxTalk(talk.id),
    onSuccess: (_, talk) => {
      notifySuccess("Toolbox talk deleted", `${talk.topic} has been removed.`)
      return queryClient.invalidateQueries({
        queryKey: toolboxTalksQueryKey(projectId),
      })
    },
    onError: (error, talk) =>
      notifyError(`Couldn't delete ${talk.topic}`, error),
  })
}
