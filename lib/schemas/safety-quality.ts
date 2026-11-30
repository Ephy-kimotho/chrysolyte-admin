import { isValid, parseISO } from "date-fns"
import { z } from "zod"

import {
  incidentTypes,
  inspectionResults,
  inspectionTypes,
  ncrEditableStatuses,
  severities,
} from "@/lib/types/safety-quality"

const requiredDateSchema = (message: string) =>
  z
    .string()
    .min(1, message)
    .refine((value) => isValid(parseISO(value)), "Enter a valid date")

const optionalDateSchema = z
  .string()
  .refine(
    (value) => value === "" || isValid(parseISO(value)),
    "Enter a valid date"
  )

export const toolboxTalkSchema = z.object({
  talkDate: requiredDateSchema("Choose the talk date"),
  topic: z
    .string()
    .trim()
    .min(1, "Enter the talk topic")
    .max(300, "Use 300 characters or fewer"),
  /** Staff IDs of everyone who attended. */
  attendeeIds: z.array(z.string()),
  signOffUrl: z.string().trim(),
})

export const ppeSchema = z.object({
  staffId: z.string("Choose the staff member").min(1, "Choose the staff member"),
  item: z
    .string()
    .trim()
    .min(1, "Enter the item issued")
    .max(200, "Use 200 characters or fewer"),
  qtyIssued: z
    .number("Enter the quantity")
    .int("Use a whole number")
    .min(1, "Issue at least one"),
  issuedDate: optionalDateSchema,
  condition: z.string().trim().max(50, "Use 50 characters or fewer"),
})

export const incidentSchema = z.object({
  incidentDate: requiredDateSchema("Choose the incident date"),
  type: z.enum(incidentTypes, "Choose the incident type"),
  description: z.string().trim().min(1, "Describe what happened"),
  /** Staff ID, or "" when no one was injured. */
  injuredPartyId: z.string(),
  severity: z.enum(severities, "Choose the severity"),
  actionTaken: z.string().trim(),
})

export const ncrSchema = z.object({
  /** Empty lets the API generate `NCR-<project>-NNN`. */
  ncrNumber: z.string().trim().max(50, "Use 50 characters or fewer"),
  description: z.string().trim().min(1, "Enter the NCR description"),
  location: z.string().trim().max(300, "Use 300 characters or fewer"),
  responsibleParty: z.string().trim().max(200, "Use 200 characters or fewer"),
  correctiveAction: z.string().trim(),
  status: z.enum(ncrEditableStatuses, "Choose the status"),
})

export const inspectionSchema = z.object({
  inspectionType: z.enum(inspectionTypes, "Choose the inspection type"),
  inspectionDate: requiredDateSchema("Choose the inspection date"),
  inspector: z.string().trim().max(200, "Use 200 characters or fewer"),
  overallResult: z.enum(inspectionResults, "Choose the result"),
  notes: z.string().trim(),
})
