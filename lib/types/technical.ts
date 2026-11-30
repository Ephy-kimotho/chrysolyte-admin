import type { z } from "zod"

import type {
  drawingSchema,
  rfiResponseSchema,
  rfiSchema,
  revisionSchema,
  variationSchema,
} from "@/lib/schemas/technical"

/** Drawing disciplines, mirroring the API's vocabulary. */
export const drawingDisciplines = [
  "Architecture",
  "Structural",
  "MEP",
  "Landscape",
  "Interior",
] as const

export type DrawingDiscipline = (typeof drawingDisciplines)[number]

export const sheetSizes = ["A0", "A1", "A2", "A3", "A4"] as const

export type SheetSize = (typeof sheetSizes)[number]

export const drawingStatuses = [
  "InProgress",
  "IssuedForConstruction",
  "AsBuilt",
  "Superseded",
] as const

export type DrawingStatus = (typeof drawingStatuses)[number]

/** New drawings start in progress until a revision is issued. */
export const newDrawingStatus: DrawingStatus = "InProgress"

export const revisionPurposes = [
  "ForApproval",
  "ForConstruction",
  "AsBuilt",
  "Superseded",
] as const

export type RevisionPurpose = (typeof revisionPurposes)[number]

export const rfiStatuses = [
  "Open",
  "Responded",
  "Closed",
  "Superseded",
] as const

export type RfiStatus = (typeof rfiStatuses)[number]

export const variationStatuses = [
  "Pending",
  "UnderReview",
  "Approved",
  "Rejected",
  "Withdrawn",
] as const

export type VariationStatus = (typeof variationStatuses)[number]

/** The only statuses a variation can be edited or decided into by hand. */
export const variationEditableStatuses = [
  "Pending",
  "UnderReview",
] as const

export type VariationEditableStatus =
  (typeof variationEditableStatuses)[number]

export type Drawing = {
  id: string
  projectId: string
  drawingNumber: string
  title: string
  /** One of `drawingDisciplines`, unless the API sends one the app doesn't know. */
  discipline: string
  scale: string | null
  /** One of `sheetSizes`, unless the API sends one the app doesn't know. */
  sheetSize: string | null
  currentRevision: string | null
  /** One of `drawingStatuses`, unless the API sends one the app doesn't know. */
  status: string
  /** Timestamp with offset, e.g. `2026-11-23T10:16:16.452928+03:00`. */
  createdAt: string
}

/** A drawing as `GET /projects/projects/{project_id}/drawings` returns it. */
export type DrawingResponse = {
  drawing_id: string
  project_id: string
  drawing_number: string
  title: string
  discipline: string
  scale: string | null
  sheet_size: string | null
  current_revision: string | null
  status: string
  created_at: string
}

export type DrawingFormValues = z.infer<typeof drawingSchema>

export type CreateDrawingPayload = {
  drawing_number: string
  title: string
  discipline: string
  scale?: string | null
  sheet_size?: string | null
  current_revision?: string | null
  status: string
}

/** `PATCH /projects/drawings/{drawing_id}`; the number can't be changed. */
export type UpdateDrawingPayload = Omit<CreateDrawingPayload, "drawing_number">

export type Revision = {
  id: string
  drawingId: string
  revisionCode: string
  description: string | null
  /** Staff ID of the person who issued it. */
  issuedBy: string
  issuedAt: string
  fileUrl: string | null
  /** One of `revisionPurposes`, unless the API sends one the app doesn't know. */
  purpose: string
  createdAt: string
}

/** A revision as `GET /projects/drawings/{drawing_id}/revisions` returns it. */
export type RevisionResponse = {
  revision_id: string
  drawing_id: string
  revision_code: string
  description: string | null
  issued_by: string
  issued_at: string
  file_url: string | null
  purpose: string
  created_at: string
}

export type RevisionFormValues = z.infer<typeof revisionSchema>

export type CreateRevisionPayload = {
  revision_code: string
  description?: string | null
  file_url?: string | null
  purpose: string
}

export type Rfi = {
  id: string
  rfiNumber: string
  projectId: string
  question: string
  /** Staff ID of the person who raised it. */
  raisedBy: string
  raisedAt: string
  /** Staff ID the RFI is directed to. */
  directedTo: string | null
  drawingId: string | null
  response: string | null
  respondedBy: string | null
  respondedAt: string | null
  /** One of `rfiStatuses`, unless the API sends one the app doesn't know. */
  status: string
  createdAt: string
}

/** An RFI as `GET /projects/projects/{project_id}/rfis` returns it. */
export type RfiResponse = {
  rfi_id: string
  rfi_number: string
  project_id: string
  question: string
  raised_by: string
  raised_at: string
  directed_to: string | null
  drawing_id: string | null
  response: string | null
  responded_by: string | null
  responded_at: string | null
  status: string
  created_at: string
}

export type RfiFormValues = z.infer<typeof rfiSchema>
export type RfiResponseFormValues = z.infer<typeof rfiResponseSchema>

export type CreateRfiPayload = {
  rfi_number?: string | null
  question: string
  directed_to?: string | null
  drawing_id?: string | null
}

export type UpdateRfiPayload = {
  question?: string
  directed_to?: string | null
  drawing_id?: string | null
}

export type Variation = {
  id: string
  variationNumber: string
  projectId: string
  description: string
  /** Staff ID of the person who instructed it. */
  instructedBy: string | null
  /** ISO date (yyyy-MM-dd). */
  instructionDate: string | null
  costImplication: number | null
  /** Days added to (or removed from) the programme. */
  programmeImplication: number | null
  /** One of `variationStatuses`, unless the API sends one the app doesn't know. */
  status: string
  approvedBy: string | null
  approvedAt: string | null
  createdAt: string
  updatedAt: string
}

/** A variation as `GET /projects/projects/{project_id}/variations` returns it. */
export type VariationResponse = {
  variation_id: string
  variation_number: string
  project_id: string
  description: string
  instructed_by: string | null
  instruction_date: string | null
  cost_implication: number | null
  programme_implication: number | null
  status: string
  approved_by: string | null
  approved_at: string | null
  created_at: string
  updated_at: string
}

export type VariationFormValues = z.infer<typeof variationSchema>

export type CreateVariationPayload = {
  variation_number?: string | null
  description: string
  instructed_by?: string | null
  instruction_date?: string | null
  cost_implication?: number | null
  programme_implication?: number | null
  status: string
}

export type UpdateVariationPayload = Omit<
  CreateVariationPayload,
  "variation_number"
>
