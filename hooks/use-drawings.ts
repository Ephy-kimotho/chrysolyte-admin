import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as technicalApi from "@/lib/api/technical"
import { notifyError, notifySuccess } from "@/lib/notify"
import type {
  Drawing,
  DrawingFormValues,
  Revision,
  RevisionFormValues,
} from "@/lib/types/technical"

/** Prefix shared by every project's drawing register query. */
export const allDrawingsQueryKey = ["drawings"] as const

export function drawingsQueryKey(projectId: string) {
  return [...allDrawingsQueryKey, projectId] as const
}

/** Prefix shared by every drawing's revision list query. */
export const allRevisionsQueryKey = ["drawing-revisions"] as const

export function revisionsQueryKey(drawingId: string) {
  return [...allRevisionsQueryKey, drawingId] as const
}

/** A project's drawing register. */
export function useDrawings(projectId: string) {
  return useQuery({
    queryKey: drawingsQueryKey(projectId),
    queryFn: () => technicalApi.listDrawings(projectId),
  })
}

/** A drawing's revisions, loaded only while its dialog is open. */
export function useRevisions(drawingId: string, enabled = true) {
  return useQuery({
    queryKey: revisionsQueryKey(drawingId),
    queryFn: () => technicalApi.listRevisions(drawingId),
    enabled,
  })
}

/** Adds a drawing to a project's register. */
export function useCreateDrawing(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: DrawingFormValues) =>
      technicalApi.createDrawing(projectId, data),
    onSuccess: (_, data) => {
      notifySuccess(
        "Drawing added",
        `${data.drawingNumber} is now in the register.`
      )
      return queryClient.invalidateQueries({
        queryKey: drawingsQueryKey(projectId),
      })
    },
    onError: (error, data) =>
      notifyError(`Couldn't add ${data.drawingNumber}`, error),
  })
}

interface UpdateDrawingOptions {
  drawing: Pick<Drawing, "id" | "drawingNumber">
  data: DrawingFormValues
}

/** Saves changes to a drawing. Its number can't change. */
export function useUpdateDrawing(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ drawing, data }: UpdateDrawingOptions) =>
      technicalApi.updateDrawing(drawing.id, data),
    onSuccess: (_, { drawing }) => {
      notifySuccess("Drawing updated", `${drawing.drawingNumber} has been saved.`)
      return queryClient.invalidateQueries({
        queryKey: drawingsQueryKey(projectId),
      })
    },
    onError: (error, { drawing }) =>
      notifyError(`Couldn't update ${drawing.drawingNumber}`, error),
  })
}

/** Deletes a drawing and its revisions. */
export function useDeleteDrawing(projectId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (drawing: Pick<Drawing, "id" | "drawingNumber">) =>
      technicalApi.deleteDrawing(drawing.id),
    onSuccess: (_, drawing) => {
      notifySuccess(
        "Drawing deleted",
        `${drawing.drawingNumber} is no longer in the register.`
      )
      return queryClient.invalidateQueries({
        queryKey: drawingsQueryKey(projectId),
      })
    },
    onError: (error, drawing) =>
      notifyError(`Couldn't delete ${drawing.drawingNumber}`, error),
  })
}

interface CreateRevisionOptions {
  data: RevisionFormValues
}

/** Issues a revision, advancing the drawing's current revision and status. */
export function useCreateRevision(
  drawing: Pick<Drawing, "id" | "drawingNumber" | "projectId">
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ data }: CreateRevisionOptions) =>
      technicalApi.createRevision(drawing.id, data),
    onSuccess: (_, { data }) => {
      notifySuccess(
        "Revision issued",
        `${drawing.drawingNumber} is now at revision ${data.revisionCode}.`
      )
      queryClient.invalidateQueries({ queryKey: revisionsQueryKey(drawing.id) })
      return queryClient.invalidateQueries({
        queryKey: drawingsQueryKey(drawing.projectId),
      })
    },
    onError: (error) =>
      notifyError(`Couldn't issue the revision for ${drawing.drawingNumber}`, error),
  })
}

/** Removes a revision from a drawing's history. */
export function useDeleteRevision(
  drawing: Pick<Drawing, "id" | "drawingNumber" | "projectId">
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (revision: Pick<Revision, "id" | "revisionCode">) =>
      technicalApi.deleteRevision(revision.id),
    onSuccess: (_, revision) => {
      notifySuccess(
        "Revision deleted",
        `Revision ${revision.revisionCode} was removed from ${drawing.drawingNumber}.`
      )
      queryClient.invalidateQueries({ queryKey: revisionsQueryKey(drawing.id) })
      return queryClient.invalidateQueries({
        queryKey: drawingsQueryKey(drawing.projectId),
      })
    },
    onError: (error, revision) =>
      notifyError(`Couldn't delete revision ${revision.revisionCode}`, error),
  })
}
