import type { z } from "zod"

import type {
  incidentSchema,
  inspectionSchema,
  ncrSchema,
  ppeSchema,
  toolboxTalkSchema,
} from "@/lib/schemas/safety-quality"

export const incidentTypes = [
  "Injury",
  "NearMiss",
  "PropertyDamage",
  "Environmental",
] as const

export type IncidentType = (typeof incidentTypes)[number]

export const severities = ["Minor", "Moderate", "Serious", "Fatal"] as const

export type Severity = (typeof severities)[number]

export const ncrStatuses = ["Open", "InProgress", "Closed"] as const

export type NcrStatus = (typeof ncrStatuses)[number]

/** The statuses an NCR form can set; closing goes through its own action. */
export const ncrEditableStatuses = ["Open", "InProgress"] as const

export type NcrEditableStatus = (typeof ncrEditableStatuses)[number]

export const inspectionTypes = [
  "Structural",
  "MEP",
  "Finishing",
  "Safety",
  "Authority",
] as const

export type InspectionType = (typeof inspectionTypes)[number]

export const inspectionResults = [
  "Pass",
  "Fail",
  "ConditionalPass",
] as const

export type InspectionResult = (typeof inspectionResults)[number]

export type ToolboxTalk = {
  id: string
  projectId: string
  /** ISO date (yyyy-MM-dd). */
  talkDate: string
  topic: string
  /** Staff ID of the facilitator. */
  facilitatorId: string
  attendeeIds: string[]
  attendeeCount: number
  signOffUrl: string | null
  createdAt: string
}

/** A toolbox talk as `GET /projects/projects/{project_id}/toolbox-talks` returns it. */
export type ToolboxTalkResponse = {
  talk_id: string
  project_id: string
  talk_date: string
  topic: string
  facilitator_id: string
  attendee_ids: string[] | null
  attendee_count: number
  sign_off_url: string | null
  created_at: string
}

export type ToolboxTalkFormValues = z.infer<typeof toolboxTalkSchema>

export type ToolboxTalkPayload = {
  talk_date: string
  topic: string
  attendee_ids: string[]
  sign_off_url?: string | null
}

export type PpeIssuance = {
  id: string
  projectId: string
  /** Staff ID of the person issued the PPE. */
  staffId: string
  item: string
  qtyIssued: number
  /** ISO date (yyyy-MM-dd). */
  issuedDate: string
  condition: string | null
  /** ISO date (yyyy-MM-dd), or null while it's outstanding. */
  returnedDate: string | null
  createdAt: string
}

/** A PPE issuance as `GET /projects/projects/{project_id}/ppe` returns it. */
export type PpeIssuanceResponse = {
  ppe_id: string
  project_id: string
  staff_id: string
  item: string
  qty_issued: number
  issued_date: string
  condition: string | null
  returned_date: string | null
  created_at: string
}

export type PpeFormValues = z.infer<typeof ppeSchema>

export type CreatePpePayload = {
  staff_id: string
  item: string
  qty_issued: number
  issued_date?: string | null
  condition?: string | null
}

export type UpdatePpePayload = {
  item?: string
  qty_issued?: number
  issued_date?: string | null
  condition?: string | null
}

export type Incident = {
  id: string
  projectId: string
  /** ISO date (yyyy-MM-dd). */
  incidentDate: string
  /** One of `incidentTypes`, unless the API sends one the app doesn't know. */
  type: string
  description: string
  /** Staff ID of the injured party, when there is one. */
  injuredPartyId: string | null
  /** One of `severities`, unless the API sends one the app doesn't know. */
  severity: string
  actionTaken: string | null
  /** Staff ID of the person who reported it. */
  reportedBy: string
  /** ISO date (yyyy-MM-dd), or null while it's open. */
  closedDate: string | null
  createdAt: string
  open: boolean
}

/** An incident as `GET /projects/incidents?project_id=…` returns it. */
export type IncidentResponse = {
  incident_id: string
  project_id: string
  incident_date: string
  type: string
  description: string
  injured_party_id: string | null
  severity: string
  action_taken: string | null
  reported_by: string
  closed_date: string | null
  created_at: string
  open: boolean
}

export type IncidentFormValues = z.infer<typeof incidentSchema>

export type IncidentPayload = {
  incident_date: string
  type: string
  description: string
  injured_party_id?: string | null
  severity: string
  action_taken?: string | null
}

export type Ncr = {
  id: string
  ncrNumber: string
  projectId: string
  description: string
  location: string | null
  /** Staff ID of the person who raised it. */
  raisedBy: string
  raisedAt: string
  responsibleParty: string | null
  correctiveAction: string | null
  photoUrls: string[] | null
  closedAt: string | null
  closedBy: string | null
  /** One of `ncrStatuses`, unless the API sends one the app doesn't know. */
  status: string
  createdAt: string
}

/** An NCR as `GET /projects/projects/{project_id}/ncrs` returns it. */
export type NcrResponse = {
  ncr_id: string
  ncr_number: string
  project_id: string
  description: string
  location: string | null
  raised_by: string
  raised_at: string
  responsible_party: string | null
  corrective_action: string | null
  photo_urls: string[] | null
  closed_at: string | null
  closed_by: string | null
  status: string
  created_at: string
}

export type NcrFormValues = z.infer<typeof ncrSchema>

export type NcrPayload = {
  ncr_number?: string | null
  description: string
  location?: string | null
  responsible_party?: string | null
  corrective_action?: string | null
  status: string
}

export type Inspection = {
  id: string
  projectId: string
  /** One of `inspectionTypes`, unless the API sends one the app doesn't know. */
  inspectionType: string
  /** ISO date (yyyy-MM-dd). */
  inspectionDate: string
  inspector: string | null
  items: Record<string, unknown>[] | null
  /** One of `inspectionResults`, unless the API sends one the app doesn't know. */
  overallResult: string
  photoUrls: string[] | null
  notes: string | null
  createdAt: string
}

/** An inspection as `GET /projects/projects/{project_id}/inspections` returns it. */
export type InspectionResponse = {
  inspection_id: string
  project_id: string
  inspection_type: string
  inspection_date: string
  inspector: string | null
  items: Record<string, unknown>[] | null
  overall_result: string
  photo_urls: string[] | null
  notes: string | null
  created_at: string
}

export type InspectionFormValues = z.infer<typeof inspectionSchema>

export type InspectionPayload = {
  inspection_type: string
  inspection_date: string
  inspector?: string | null
  overall_result: string
  notes?: string | null
}
