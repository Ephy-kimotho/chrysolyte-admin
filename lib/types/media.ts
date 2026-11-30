export type MediaAsset = {
  assetId: string
  tag: string
  entityType: string
  entityId: string | null
  url: string
  filename: string | null
  contentType: string
  sizeBytes: number
  caption: string | null
  position: number
  uploadedBy: string
  createdAt: string
}

export const mediaTags = [
  "project.cover",
  "project.gallery",
  "site_report.photo",
  "facility.gallery",
  "announcement.image",
  "brand.logo",
  "brand.hero",
  "public.logo",
  "public.hero",
  "public.structure",
  "public.room_formation",
  "public.fitout",
  "public.completion",
  "public.villa_render",
  "public.interior",
  "public.flyer",
  "public.process_gallery",
  "public.services_gallery",
  "public.about_gallery",
] as const

export const mediaEntityTypes = [
  "project",
  "site_report",
  "facility",
  "announcement",
  "brand",
  "public_site",
] as const
