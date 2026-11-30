import { axiosInstance } from "@/lib/axios"
import {
  drawingDisciplines,
  drawingStatuses,
  revisionPurposes,
  rfiStatuses,
  sheetSizes,
  variationStatuses,
  type CreateDrawingPayload,
  type CreateRevisionPayload,
  type CreateRfiPayload,
  type CreateVariationPayload,
  type Drawing,
  type DrawingFormValues,
  type DrawingResponse,
  type Rfi,
  type RfiFormValues,
  type RfiResponse,
  type RfiResponseFormValues,
  type Revision,
  type RevisionFormValues,
  type RevisionResponse,
  type UpdateDrawingPayload,
  type UpdateRfiPayload,
  type UpdateVariationPayload,
  type Variation,
  type VariationFormValues,
  type VariationResponse,
} from "@/lib/types/technical"

function projectPath(projectId: string) {
  return `/projects/projects/${encodeURIComponent(projectId)}`
}

function drawingPath(drawingId: string) {
  return `/projects/drawings/${encodeURIComponent(drawingId)}`
}

function revisionPath(revisionId: string) {
  return `/projects/revisions/${encodeURIComponent(revisionId)}`
}

function rfiPath(rfiId: string) {
  return `/projects/rfis/${encodeURIComponent(rfiId)}`
}

function variationPath(variationId: string) {
  return `/projects/variations/${encodeURIComponent(variationId)}`
}

/**
 * Matches `value` to one of `known` case-insensitively, so `inprogress`
 * shows as `InProgress`. An unknown value passes through.
 */
function toKnown(known: readonly string[], value: string) {
  const lower = value.toLowerCase()
  return known.find((item) => item.toLowerCase() === lower) ?? value
}

/** Trimmed text, or undefined so the API omits an empty optional field. */
function optionalText(value: string) {
  const trimmed = value.trim()
  return trimmed ? trimmed : undefined
}

function toDrawing(drawing: DrawingResponse): Drawing {
  return {
    id: drawing.drawing_id,
    projectId: drawing.project_id,
    drawingNumber: drawing.drawing_number,
    title: drawing.title,
    discipline: toKnown(drawingDisciplines, drawing.discipline),
    scale: drawing.scale,
    sheetSize: drawing.sheet_size
      ? toKnown(sheetSizes, drawing.sheet_size)
      : null,
    currentRevision: drawing.current_revision,
    status: toKnown(drawingStatuses, drawing.status),
    createdAt: drawing.created_at,
  }
}

function toRevision(revision: RevisionResponse): Revision {
  return {
    id: revision.revision_id,
    drawingId: revision.drawing_id,
    revisionCode: revision.revision_code,
    description: revision.description,
    issuedBy: revision.issued_by,
    issuedAt: revision.issued_at,
    fileUrl: revision.file_url,
    purpose: toKnown(revisionPurposes, revision.purpose),
    createdAt: revision.created_at,
  }
}

function toRfi(rfi: RfiResponse): Rfi {
  return {
    id: rfi.rfi_id,
    rfiNumber: rfi.rfi_number,
    projectId: rfi.project_id,
    question: rfi.question,
    raisedBy: rfi.raised_by,
    raisedAt: rfi.raised_at,
    directedTo: rfi.directed_to,
    drawingId: rfi.drawing_id,
    response: rfi.response,
    respondedBy: rfi.responded_by,
    respondedAt: rfi.responded_at,
    status: toKnown(rfiStatuses, rfi.status),
    createdAt: rfi.created_at,
  }
}

function toVariation(variation: VariationResponse): Variation {
  return {
    id: variation.variation_id,
    variationNumber: variation.variation_number,
    projectId: variation.project_id,
    description: variation.description,
    instructedBy: variation.instructed_by,
    instructionDate: variation.instruction_date,
    costImplication: variation.cost_implication,
    programmeImplication: variation.programme_implication,
    status: toKnown(variationStatuses, variation.status),
    approvedBy: variation.approved_by,
    approvedAt: variation.approved_at,
    createdAt: variation.created_at,
    updatedAt: variation.updated_at,
  }
}

// ── Drawings ──────────────────────────────────────────────────────

function drawingFields(values: DrawingFormValues) {
  return {
    title: values.title.trim(),
    discipline: values.discipline,
    status: values.status,
    ...(optionalText(values.scale) && { scale: values.scale.trim() }),
    ...(optionalText(values.sheetSize) && {
      sheet_size: values.sheetSize.trim(),
    }),
    ...(optionalText(values.currentRevision) && {
      current_revision: values.currentRevision.trim(),
    }),
  }
}

/** A project's drawing register, by discipline then number. */
export async function listDrawings(projectId: string) {
  const response = await axiosInstance.get<DrawingResponse[]>(
    `${projectPath(projectId)}/drawings`
  )
  return response.data.map(toDrawing)
}

export async function createDrawing(
  projectId: string,
  values: DrawingFormValues
) {
  const payload: CreateDrawingPayload = {
    drawing_number: values.drawingNumber.trim(),
    ...drawingFields(values),
  }

  const response = await axiosInstance.post<DrawingResponse>(
    `${projectPath(projectId)}/drawings`,
    payload
  )
  return toDrawing(response.data)
}

export async function updateDrawing(
  drawingId: string,
  values: DrawingFormValues
) {
  const payload: UpdateDrawingPayload = drawingFields(values)

  const response = await axiosInstance.patch<DrawingResponse>(
    drawingPath(drawingId),
    payload
  )
  return toDrawing(response.data)
}

export async function deleteDrawing(drawingId: string) {
  await axiosInstance.delete(drawingPath(drawingId))
}

// ── Drawing revisions ─────────────────────────────────────────────

/** A drawing's revisions, newest issued first. */
export async function listRevisions(drawingId: string) {
  const response = await axiosInstance.get<RevisionResponse[]>(
    `${drawingPath(drawingId)}/revisions`
  )
  return response.data.map(toRevision)
}

/** Issues a revision; it advances the drawing's current revision and status. */
export async function createRevision(
  drawingId: string,
  values: RevisionFormValues
) {
  const payload: CreateRevisionPayload = {
    revision_code: values.revisionCode.trim(),
    purpose: values.purpose,
    ...(optionalText(values.description) && {
      description: values.description.trim(),
    }),
    ...(optionalText(values.fileUrl) && {
      file_url: values.fileUrl.trim(),
    }),
  }

  const response = await axiosInstance.post<RevisionResponse>(
    `${drawingPath(drawingId)}/revisions`,
    payload
  )
  return toRevision(response.data)
}

export async function deleteRevision(revisionId: string) {
  await axiosInstance.delete(revisionPath(revisionId))
}

// ── RFIs ──────────────────────────────────────────────────────────

/** A project's RFIs. Open ones come first in the API's ordering. */
export async function listRfis(projectId: string) {
  const response = await axiosInstance.get<RfiResponse[]>(
    `${projectPath(projectId)}/rfis`
  )
  return response.data.map(toRfi)
}

export async function createRfi(projectId: string, values: RfiFormValues) {
  const payload: CreateRfiPayload = {
    question: values.question.trim(),
    ...(optionalText(values.rfiNumber) && {
      rfi_number: values.rfiNumber.trim(),
    }),
    ...(values.directedTo && { directed_to: values.directedTo }),
    ...(values.drawingId && { drawing_id: values.drawingId }),
  }

  const response = await axiosInstance.post<RfiResponse>(
    `${projectPath(projectId)}/rfis`,
    payload
  )
  return toRfi(response.data)
}

export async function updateRfi(
  rfiId: string,
  values: RfiFormValues
) {
  const payload: UpdateRfiPayload = {
    question: values.question.trim(),
    ...(values.directedTo && { directed_to: values.directedTo }),
    ...(values.drawingId && { drawing_id: values.drawingId }),
  }

  const response = await axiosInstance.patch<RfiResponse>(
    rfiPath(rfiId),
    payload
  )
  return toRfi(response.data)
}

/** Records the answer. The RFI moves from `Open` to `Responded`. */
export async function respondRfi(
  rfiId: string,
  values: RfiResponseFormValues
) {
  const response = await axiosInstance.post<RfiResponse>(
    `${rfiPath(rfiId)}/respond`,
    { response: values.response.trim() }
  )
  return toRfi(response.data)
}

export async function closeRfi(rfiId: string) {
  const response = await axiosInstance.post<RfiResponse>(
    `${rfiPath(rfiId)}/close`
  )
  return toRfi(response.data)
}

export async function deleteRfi(rfiId: string) {
  await axiosInstance.delete(rfiPath(rfiId))
}

// ── Variations ────────────────────────────────────────────────────

function variationFields(values: VariationFormValues) {
  const cost = values.costImplication.trim()
  const programme = values.programmeImplication.trim()

  return {
    description: values.description.trim(),
    status: values.status,
    ...(values.instructedBy && { instructed_by: values.instructedBy }),
    ...(optionalText(values.instructionDate) && {
      instruction_date: values.instructionDate,
    }),
    ...(cost && { cost_implication: Number(cost) }),
    ...(programme && { programme_implication: Number(programme) }),
  }
}

/** A project's variations, most recently raised first. */
export async function listVariations(projectId: string) {
  const response = await axiosInstance.get<VariationResponse[]>(
    `${projectPath(projectId)}/variations`
  )
  return response.data.map(toVariation)
}

/** New variations start pending; the API generates the number when left empty. */
export async function createVariation(
  projectId: string,
  values: VariationFormValues
) {
  const payload: CreateVariationPayload = {
    ...variationFields(values),
    status: "Pending",
    ...(optionalText(values.variationNumber) && {
      variation_number: values.variationNumber.trim(),
    }),
  }

  const response = await axiosInstance.post<VariationResponse>(
    `${projectPath(projectId)}/variations`,
    payload
  )
  return toVariation(response.data)
}

export async function updateVariation(
  variationId: string,
  values: VariationFormValues
) {
  const payload: UpdateVariationPayload = variationFields(values)

  const response = await axiosInstance.patch<VariationResponse>(
    variationPath(variationId),
    payload
  )
  return toVariation(response.data)
}

/** Approves (`approved: true`) or rejects a pending variation. */
export async function decideVariation(
  variationId: string,
  approved: boolean
) {
  const response = await axiosInstance.post<VariationResponse>(
    `${variationPath(variationId)}/${approved ? "approve" : "reject"}`
  )
  return toVariation(response.data)
}

export async function deleteVariation(variationId: string) {
  await axiosInstance.delete(variationPath(variationId))
}
