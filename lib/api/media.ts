"use client"

import { axiosInstance } from "@/lib/axios"
import type { MediaAsset } from "@/lib/types/media"

type MediaResponse = {
  asset_id: string
  tag: string
  entity_type: string
  entity_id: string | null
  url: string
  filename: string | null
  content_type: string
  size_bytes: number
  caption: string | null
  position: number
  uploaded_by: string
  created_at: string
}

export function toMediaAsset(row: MediaResponse): MediaAsset {
  return {
    assetId: row.asset_id,
    tag: row.tag,
    entityType: row.entity_type,
    entityId: row.entity_id,
    url: row.url,
    filename: row.filename,
    contentType: row.content_type,
    sizeBytes: row.size_bytes,
    caption: row.caption,
    position: row.position,
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at,
  }
}

export async function listMedia(filters: {
  tag?: string
  entityType?: string
  entityId?: string
} = {}) {
  const response = await axiosInstance.get<MediaResponse[]>("/projects/media", {
    params: {
      tag: filters.tag || undefined,
      entity_type: filters.entityType || undefined,
      entity_id: filters.entityId || undefined,
    },
  })
  return response.data.map(toMediaAsset)
}

export async function uploadMedia(values: {
  file: File
  tag: string
  entityType: string
  entityId?: string
  caption?: string
}) {
  const body = new FormData()
  body.append("file", values.file)
  body.append("tag", values.tag)
  body.append("entity_type", values.entityType)
  if (values.entityId) body.append("entity_id", values.entityId)
  if (values.caption) body.append("caption", values.caption)
  const response = await axiosInstance.post<MediaResponse>(
    "/projects/media",
    body
  )
  return toMediaAsset(response.data)
}

export async function uploadMediaBulk(values: {
  files: File[]
  tag: string
  entityType: string
  entityId?: string
  caption?: string
}) {
  const body = new FormData()
  for (const file of values.files) body.append("files", file)
  body.append("tag", values.tag)
  body.append("entity_type", values.entityType)
  if (values.entityId) body.append("entity_id", values.entityId)
  if (values.caption) body.append("caption", values.caption)
  const response = await axiosInstance.post<MediaResponse[]>(
    "/projects/media/bulk",
    body
  )
  return response.data.map(toMediaAsset)
}

export async function updateMedia(
  assetId: string,
  values: { caption?: string; position?: number }
) {
  const response = await axiosInstance.patch<MediaResponse>(
    `/projects/media/${encodeURIComponent(assetId)}`,
    values
  )
  return toMediaAsset(response.data)
}

export async function deleteMedia(assetId: string) {
  await axiosInstance.delete(`/projects/media/${encodeURIComponent(assetId)}`)
}
