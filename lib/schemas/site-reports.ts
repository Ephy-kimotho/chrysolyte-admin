import { endOfToday, isAfter, isValid, parseISO } from "date-fns"
import { z } from "zod"

import { siteReportVisibilities } from "@/lib/types/site-reports"

const isoDateSchema = (requiredMessage: string) =>
  z
    .string()
    .min(1, requiredMessage)
    .refine((value) => isValid(parseISO(value)), "Enter a valid date")

/**
 * The create report form. Every section is optional except the date and the
 * visibility, matching `SiteReportCreate` on the API.
 */
export const siteReportSchema = z.object({
  reportDate: isoDateSchema("Choose the report date").refine(
    (value) => !isAfter(parseISO(value), endOfToday()),
    "The report date can't be in the future"
  ),
  weather: z.string().trim(),
  /** A string while it's being typed; converted to a number in the payload. */
  workforceTotal: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^\d+$/.test(value),
      "Enter the number of workers"
    ),
  workforceBreakdown: z.string().trim(),
  workCompleted: z.string().trim(),
  workInProgress: z.string().trim(),
  materials: z.string().trim(),
  equipment: z.string().trim(),
  quality: z.string().trim(),
  safety: z.string().trim(),
  welfare: z.string().trim(),
  delays: z.string().trim(),
  consultantInstructions: z.string().trim(),
  decisionsRequired: z.string().trim(),
  lookAhead: z.string().trim(),
  visibility: z.enum(siteReportVisibilities, "Choose who can see the report"),
})
