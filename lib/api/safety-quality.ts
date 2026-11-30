import { axiosInstance } from "@/lib/axios"
import {
  incidentTypes,
  inspectionResults,
  inspectionTypes,
  ncrStatuses,
  severities,
  type CreatePpePayload,
  type Incident,
  type IncidentFormValues,
  type IncidentPayload,
  type IncidentResponse,
  type Inspection,
  type InspectionFormValues,
  type InspectionPayload,
  type InspectionResponse,
  type Ncr,
  type NcrFormValues,
  type NcrPayload,
  type NcrResponse,
  type PpeFormValues,
  type PpeIssuance,
  type PpeIssuanceResponse,
  type ToolboxTalk,
  type ToolboxTalkFormValues,
  type ToolboxTalkPayload,
  type ToolboxTalkResponse,
  type UpdatePpePayload,
} from "@/lib/types/safety-quality"

function projectPath(projectId: string) {
  return `/projects/projects/${encodeURIComponent(projectId)}`
}

function talkPath(talkId: string) {
  return `/projects/toolbox-talks/${encodeURIComponent(talkId)}`
}

function ppePath(ppeId: string) {
  return `/projects/ppe/${encodeURIComponent(ppeId)}`
}

function incidentPath(incidentId: string) {
  return `/projects/incidents/${encodeURIComponent(incidentId)}`
}

function ncrPath(ncrId: string) {
  return `/projects/ncrs/${encodeURIComponent(ncrId)}`
}

function inspectionPath(inspectionId: string) {
  return `/projects/inspections/${encodeURIComponent(inspectionId)}`
}

/**
 * Matches `value` to one of `known` case-insensitively, so `nearmiss` shows
 * as `NearMiss`. An unknown value passes through.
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

function toToolboxTalk(talk: ToolboxTalkResponse): ToolboxTalk {
  return {
    id: talk.talk_id,
    projectId: talk.project_id,
    talkDate: talk.talk_date,
    topic: talk.topic,
    facilitatorId: talk.facilitator_id,
    attendeeIds: talk.attendee_ids ?? [],
    attendeeCount: talk.attendee_count,
    signOffUrl: talk.sign_off_url,
    createdAt: talk.created_at,
  }
}

function toPpe(ppe: PpeIssuanceResponse): PpeIssuance {
  return {
    id: ppe.ppe_id,
    projectId: ppe.project_id,
    staffId: ppe.staff_id,
    item: ppe.item,
    qtyIssued: ppe.qty_issued,
    issuedDate: ppe.issued_date,
    condition: ppe.condition,
    returnedDate: ppe.returned_date,
    createdAt: ppe.created_at,
  }
}

function toIncident(incident: IncidentResponse): Incident {
  return {
    id: incident.incident_id,
    projectId: incident.project_id,
    incidentDate: incident.incident_date,
    type: toKnown(incidentTypes, incident.type),
    description: incident.description,
    injuredPartyId: incident.injured_party_id,
    severity: toKnown(severities, incident.severity),
    actionTaken: incident.action_taken,
    reportedBy: incident.reported_by,
    closedDate: incident.closed_date,
    createdAt: incident.created_at,
    open: incident.open,
  }
}

function toNcr(ncr: NcrResponse): Ncr {
  return {
    id: ncr.ncr_id,
    ncrNumber: ncr.ncr_number,
    projectId: ncr.project_id,
    description: ncr.description,
    location: ncr.location,
    raisedBy: ncr.raised_by,
    raisedAt: ncr.raised_at,
    responsibleParty: ncr.responsible_party,
    correctiveAction: ncr.corrective_action,
    photoUrls: ncr.photo_urls,
    closedAt: ncr.closed_at,
    closedBy: ncr.closed_by,
    status: toKnown(ncrStatuses, ncr.status),
    createdAt: ncr.created_at,
  }
}

function toInspection(inspection: InspectionResponse): Inspection {
  return {
    id: inspection.inspection_id,
    projectId: inspection.project_id,
    inspectionType: toKnown(inspectionTypes, inspection.inspection_type),
    inspectionDate: inspection.inspection_date,
    inspector: inspection.inspector,
    items: inspection.items,
    overallResult: toKnown(inspectionResults, inspection.overall_result),
    photoUrls: inspection.photo_urls,
    notes: inspection.notes,
    createdAt: inspection.created_at,
  }
}

// ── Toolbox talks ─────────────────────────────────────────────────

/** A project's toolbox talks, most recent first. */
export async function listToolboxTalks(projectId: string) {
  const response = await axiosInstance.get<ToolboxTalkResponse[]>(
    `${projectPath(projectId)}/toolbox-talks`
  )
  return response.data.map(toToolboxTalk)
}

function toolboxTalkPayload(
  values: ToolboxTalkFormValues
): ToolboxTalkPayload {
  return {
    talk_date: values.talkDate,
    topic: values.topic.trim(),
    attendee_ids: values.attendeeIds,
    ...(optionalText(values.signOffUrl) && {
      sign_off_url: values.signOffUrl.trim(),
    }),
  }
}

export async function createToolboxTalk(
  projectId: string,
  values: ToolboxTalkFormValues
) {
  const response = await axiosInstance.post<ToolboxTalkResponse>(
    `${projectPath(projectId)}/toolbox-talks`,
    toolboxTalkPayload(values)
  )
  return toToolboxTalk(response.data)
}

export async function updateToolboxTalk(
  talkId: string,
  values: ToolboxTalkFormValues
) {
  const response = await axiosInstance.patch<ToolboxTalkResponse>(
    talkPath(talkId),
    toolboxTalkPayload(values)
  )
  return toToolboxTalk(response.data)
}

export async function deleteToolboxTalk(talkId: string) {
  await axiosInstance.delete(talkPath(talkId))
}

// ── PPE issuances ─────────────────────────────────────────────────

/** A project's PPE issuances, most recently issued first. */
export async function listPpe(projectId: string) {
  const response = await axiosInstance.get<PpeIssuanceResponse[]>(
    `${projectPath(projectId)}/ppe`
  )
  return response.data.map(toPpe)
}

export async function createPpe(
  projectId: string,
  values: PpeFormValues
) {
  const payload: CreatePpePayload = {
    staff_id: values.staffId,
    item: values.item.trim(),
    qty_issued: values.qtyIssued,
    ...(optionalText(values.issuedDate) && {
      issued_date: values.issuedDate,
    }),
    ...(optionalText(values.condition) && {
      condition: values.condition.trim(),
    }),
  }

  const response = await axiosInstance.post<PpeIssuanceResponse>(
    `${projectPath(projectId)}/ppe`,
    payload
  )
  return toPpe(response.data)
}

export async function updatePpe(
  ppeId: string,
  values: PpeFormValues
) {
  const payload: UpdatePpePayload = {
    item: values.item.trim(),
    qty_issued: values.qtyIssued,
    ...(optionalText(values.issuedDate) && {
      issued_date: values.issuedDate,
    }),
    ...(optionalText(values.condition) && {
      condition: values.condition.trim(),
    }),
  }

  const response = await axiosInstance.patch<PpeIssuanceResponse>(
    ppePath(ppeId),
    payload
  )
  return toPpe(response.data)
}

/** Marks an outstanding issuance as returned today. */
export async function returnPpe(ppeId: string) {
  const response = await axiosInstance.post<PpeIssuanceResponse>(
    `${ppePath(ppeId)}/return`
  )
  return toPpe(response.data)
}

export async function deletePpe(ppeId: string) {
  await axiosInstance.delete(ppePath(ppeId))
}

// ── Incidents ─────────────────────────────────────────────────────

/** A project's incidents, most recent first. */
export async function listIncidents(projectId: string) {
  const response = await axiosInstance.get<IncidentResponse[]>(
    "/projects/incidents",
    { params: { project_id: projectId } }
  )
  return response.data.map(toIncident)
}

function incidentPayload(values: IncidentFormValues): IncidentPayload {
  return {
    incident_date: values.incidentDate,
    type: values.type,
    description: values.description.trim(),
    severity: values.severity,
    ...(values.injuredPartyId && {
      injured_party_id: values.injuredPartyId,
    }),
    ...(optionalText(values.actionTaken) && {
      action_taken: values.actionTaken.trim(),
    }),
  }
}

export async function createIncident(
  projectId: string,
  values: IncidentFormValues
) {
  const response = await axiosInstance.post<IncidentResponse>(
    `${projectPath(projectId)}/incidents`,
    incidentPayload(values)
  )
  return toIncident(response.data)
}

export async function updateIncident(
  incidentId: string,
  values: IncidentFormValues
) {
  const response = await axiosInstance.patch<IncidentResponse>(
    incidentPath(incidentId),
    incidentPayload(values)
  )
  return toIncident(response.data)
}

/** Closes an open incident, optionally recording the corrective action. */
export async function closeIncident(incidentId: string, action: string) {
  const response = await axiosInstance.post<IncidentResponse>(
    `${incidentPath(incidentId)}/close`,
    null,
    { params: { action: optionalText(action) } }
  )
  return toIncident(response.data)
}

export async function deleteIncident(incidentId: string) {
  await axiosInstance.delete(incidentPath(incidentId))
}

// ── NCRs ──────────────────────────────────────────────────────────

/** A project's non-conformance reports, most recently raised first. */
export async function listNcrs(projectId: string) {
  const response = await axiosInstance.get<NcrResponse[]>(
    `${projectPath(projectId)}/ncrs`
  )
  return response.data.map(toNcr)
}

function ncrPayload(values: NcrFormValues): NcrPayload {
  return {
    description: values.description.trim(),
    status: values.status,
    ...(optionalText(values.ncrNumber) && {
      ncr_number: values.ncrNumber.trim(),
    }),
    ...(optionalText(values.location) && {
      location: values.location.trim(),
    }),
    ...(optionalText(values.responsibleParty) && {
      responsible_party: values.responsibleParty.trim(),
    }),
    ...(optionalText(values.correctiveAction) && {
      corrective_action: values.correctiveAction.trim(),
    }),
  }
}

export async function createNcr(projectId: string, values: NcrFormValues) {
  const response = await axiosInstance.post<NcrResponse>(
    `${projectPath(projectId)}/ncrs`,
    ncrPayload(values)
  )
  return toNcr(response.data)
}

export async function updateNcr(ncrId: string, values: NcrFormValues) {
  const response = await axiosInstance.patch<NcrResponse>(
    ncrPath(ncrId),
    ncrPayload(values)
  )
  return toNcr(response.data)
}

/** Closes an NCR. The API requires a corrective action to be recorded. */
export async function closeNcr(ncrId: string) {
  const response = await axiosInstance.post<NcrResponse>(
    `${ncrPath(ncrId)}/close`
  )
  return toNcr(response.data)
}

export async function deleteNcr(ncrId: string) {
  await axiosInstance.delete(ncrPath(ncrId))
}

// ── Inspections ───────────────────────────────────────────────────

/** A project's inspections, most recent first. */
export async function listInspections(projectId: string) {
  const response = await axiosInstance.get<InspectionResponse[]>(
    `${projectPath(projectId)}/inspections`
  )
  return response.data.map(toInspection)
}

function inspectionPayload(
  values: InspectionFormValues
): InspectionPayload {
  return {
    inspection_type: values.inspectionType,
    inspection_date: values.inspectionDate,
    overall_result: values.overallResult,
    ...(optionalText(values.inspector) && {
      inspector: values.inspector.trim(),
    }),
    ...(optionalText(values.notes) && { notes: values.notes.trim() }),
  }
}

export async function createInspection(
  projectId: string,
  values: InspectionFormValues
) {
  const response = await axiosInstance.post<InspectionResponse>(
    `${projectPath(projectId)}/inspections`,
    inspectionPayload(values)
  )
  return toInspection(response.data)
}

export async function updateInspection(
  inspectionId: string,
  values: InspectionFormValues
) {
  const response = await axiosInstance.patch<InspectionResponse>(
    inspectionPath(inspectionId),
    inspectionPayload(values)
  )
  return toInspection(response.data)
}

export async function deleteInspection(inspectionId: string) {
  await axiosInstance.delete(inspectionPath(inspectionId))
}
