import { isValid, parseISO } from "date-fns"
import { z } from "zod"

/**
 * The fields both deliverable forms hold. Only the update form shows
 * `clientApproved`; a new deliverable always starts as pending.
 *
 * Discipline and stage accept a custom value typed under “Other”, so they
 * are free strings rather than enums.
 */
export const designDeliverableSchema = z.object({
  projectId: z.string("Choose a project").min(1, "Choose a project"),
  discipline: z
    .string("Choose the discipline")
    .trim()
    .min(1, "Choose the discipline")
    .max(100, "Keep the discipline under 100 characters"),
  stage: z
    .string("Choose the stage")
    .trim()
    .min(1, "Choose the stage")
    .max(50, "Keep the stage under 50 characters"),
  deliverable: z.string().trim().min(1, "Enter the deliverable"),
  leadId: z.string("Choose who leads it").min(1, "Choose who leads it"),
  reviewerId: z.string("Choose who reviews it").min(1, "Choose who reviews it"),
  deadline: z
    .string()
    .min(1, "Choose the deadline")
    .refine((value) => isValid(parseISO(value)), "Enter a valid date"),
  progress: z
    .number("Enter progress from 0 to 100")
    .int("Use a whole number")
    .min(0, "Progress can't be below 0%")
    .max(100, "Progress can't be above 100%"),
  /** Whether the client has approved it. */
  clientApproved: z.boolean(),
})
