import { isValid, parseISO } from "date-fns"
import { z } from "zod"

import {
  drawingDisciplines,
  drawingStatuses,
  revisionPurposes,
  variationEditableStatuses,
} from "@/lib/types/technical"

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

/** A money amount typed as text, so the field can be left empty. */
const optionalAmountSchema = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      (Number.isFinite(Number(value)) && Number(value) >= 0),
    "Enter a valid amount"
  )

/** Whole days, optionally negative when the programme is shortened. */
const optionalDaysSchema = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^-?\d+$/.test(value),
    "Enter a whole number of days"
  )

export const drawingSchema = z.object({
  drawingNumber: z
    .string()
    .trim()
    .min(1, "Enter the drawing number")
    .max(50, "Use 50 characters or fewer"),
  title: z
    .string()
    .trim()
    .min(1, "Enter the drawing title")
    .max(300, "Use 300 characters or fewer"),
  discipline: z.enum(drawingDisciplines, "Choose the discipline"),
  scale: z.string().trim().max(30, "Use 30 characters or fewer"),
  /** Empty when no sheet size is recorded. */
  sheetSize: z.string().trim(),
  currentRevision: z.string().trim().max(10, "Use 10 characters or fewer"),
  status: z.enum(drawingStatuses, "Choose the status"),
})

export const revisionSchema = z.object({
  revisionCode: z
    .string()
    .trim()
    .min(1, "Enter the revision code")
    .max(10, "Use 10 characters or fewer"),
  description: z.string().trim(),
  fileUrl: z.string().trim(),
  purpose: z.enum(revisionPurposes, "Choose the purpose"),
})

export const rfiSchema = z.object({
  /** Empty lets the API generate `RFI-<project>-NNN`. */
  rfiNumber: z.string().trim().max(50, "Use 50 characters or fewer"),
  question: z.string().trim().min(1, "Enter the RFI question"),
  /** Staff ID, or "" when it isn't directed to anyone in particular. */
  directedTo: z.string(),
  /** Drawing ID, or "" when it isn't about a drawing. */
  drawingId: z.string(),
})

export const rfiResponseSchema = z.object({
  response: z.string().trim().min(1, "Enter the response"),
})

export const variationSchema = z.object({
  /** Empty lets the API generate `VAR-<project>-NNN`. */
  variationNumber: z.string().trim().max(50, "Use 50 characters or fewer"),
  description: z.string().trim().min(1, "Enter the variation description"),
  /** Staff ID, or "" when no instructor is recorded. */
  instructedBy: z.string(),
  instructionDate: optionalDateSchema,
  costImplication: optionalAmountSchema,
  programmeImplication: optionalDaysSchema,
  status: z.enum(variationEditableStatuses, "Choose the status"),
})
