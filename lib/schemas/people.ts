import { isValid, parseISO } from "date-fns"
import { z } from "zod"

import {
  attendanceStatuses,
  leaveTypes,
  welfareConsumptionCategories,
  welfareIssuanceCategories,
} from "@/lib/types/people"

const isValidIsoDate = (value: string) => isValid(parseISO(value))

const isoDateSchema = (label: string) =>
  z
    .string()
    .min(1, `Choose the ${label}`)
    .refine(isValidIsoDate, "Enter a valid date")

const scoreSchema = (label: string) =>
  z
    .number(`Enter the ${label} score`)
    .int("Use a whole number")
    .min(0, "The score can't be negative")
    .max(100, "The score can't be more than 100")

export const recordAttendanceSchema = z.object({
  status: z.enum(attendanceStatuses, "Choose the attendance status"),
})

export const createKpiSchema = z.object({
  period: z
    .string()
    .trim()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Enter the period as YYYY-MM"),
  attendanceScore: scoreSchema("attendance"),
  productivity: scoreSchema("productivity"),
  quality: scoreSchema("quality"),
  timeliness: scoreSchema("timeliness"),
  reliability: scoreSchema("reliability"),
  safetyCompliance: scoreSchema("safety compliance"),
  teamwork: scoreSchema("teamwork"),
  initiative: scoreSchema("initiative"),
  clientConduct: scoreSchema("client conduct"),
  notes: z.string().trim().max(500, "Keep the notes under 500 characters"),
})

export const createLeaveSchema = z
  .object({
    staffId: z.string().min(1, "Choose a staff member"),
    type: z.enum(leaveTypes, "Choose the leave type"),
    fromDate: isoDateSchema("start date"),
    toDate: isoDateSchema("end date"),
    reason: z.string().trim().max(500, "Keep the reason under 500 characters"),
  })
  .refine((values) => values.toDate >= values.fromDate, {
    // ISO dates compare correctly as text.
    message: "The end date can't be before the start date",
    path: ["toDate"],
  })

export const approveLeaveSchema = z.object({
  leaveId: z.string().trim().min(1, "Enter the leave request ID"),
})

export const createWelfareIssuanceSchema = z.object({
  staffId: z.string().min(1, "Choose a staff member"),
  projectId: z.string().min(1, "Choose a project"),
  category: z.enum(welfareIssuanceCategories, "Choose a category"),
  item: z.string().trim().min(1, "Enter the item"),
  qtyIssued: z
    .number("Enter the quantity")
    .positive("The quantity must be more than 0"),
  issuedDate: isoDateSchema("issue date"),
  condition: z
    .string()
    .trim()
    .max(50, "Keep the condition under 50 characters"),
  notes: z.string().trim().max(500, "Keep the notes under 500 characters"),
})

export const returnWelfareIssuanceSchema = z.object({
  returnedDate: isoDateSchema("return date"),
  condition: z
    .string()
    .trim()
    .max(50, "Keep the condition under 50 characters"),
})

export const createWelfareConsumptionSchema = z.object({
  projectId: z.string().min(1, "Choose a project"),
  logDate: isoDateSchema("date"),
  item: z.string().trim().min(1, "Enter the item"),
  category: z.enum(welfareConsumptionCategories, "Choose a category"),
  workerCount: z
    .number("Enter the worker count")
    .int("Use a whole number")
    .min(0, "The worker count can't be negative"),
  qtyConsumed: z
    .number("Enter the quantity consumed")
    .min(0, "The quantity can't be negative"),
})
