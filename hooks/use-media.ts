"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as mediaApi from "@/lib/api/media"
import { notifyError, notifySuccess } from "@/lib/notify"

export const mediaKeys = {
  all: ["media"] as const,
  list: (filters: Record<string, string | undefined>) =>
    ["media", filters] as const,
}

export function useMedia(filters: {
  tag?: string
  entityType?: string
  entityId?: string
}) {
  return useQuery({
    queryKey: mediaKeys.list(filters),
    queryFn: () => mediaApi.listMedia(filters),
    placeholderData: (previous) => previous,
  })
}

export function useUploadMedia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: mediaApi.uploadMedia,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mediaKeys.all })
      notifySuccess("Image uploaded")
    },
    onError: (error) => notifyError("Couldn't upload the image", error),
  })
}

export function useUpdateMedia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      assetId,
      values,
    }: {
      assetId: string
      values: { caption?: string; position?: number }
    }) => mediaApi.updateMedia(assetId, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mediaKeys.all })
      notifySuccess("Image updated")
    },
    onError: (error) => notifyError("Couldn't update the image", error),
  })
}

export function useDeleteMedia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: mediaApi.deleteMedia,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: mediaKeys.all })
      notifySuccess("Image deleted")
    },
    onError: (error) => notifyError("Couldn't delete the image", error),
  })
}

export { mediaApi }
