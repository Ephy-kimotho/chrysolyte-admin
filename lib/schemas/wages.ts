import { isValid, parseISO } from "date-fns"
import { z } from "zod"

export const createWageSchema = z
  .object({
    staffId: z.string().min(1, "Choose a staff member"),
    weekStart: z
      .string()
      .min(1, "Choose the week")
      .refine(
        (value) => isValid(parseISO(value)) && parseISO(value).getDay() === 0,
        "The week must start on a Sunday"
      ),
    daysWorked: z
      .number("Enter the days worked")
      .int("Use a whole number")
      .min(0, "The days worked can't be negative")
      .max(6, "Days worked can't be more than 6 (Saturday is Sabbath)"),
    dailyRate: z
      .number("Enter the daily rate in KES")
      .min(0, "The daily rate can't be negative"),
    overtime: z
      .number("Enter the overtime amount")
      .min(0, "The overtime can't be negative"),
    advance: z
      .number("Enter the advance amount")
      .min(0, "The advance can't be negative"),
    deductions: z
      .number("Enter the deductions")
      .min(0, "The deductions can't be negative"),
  })
  .refine(
    (values) =>
      values.advance + values.deductions <=
      values.daysWorked * values.dailyRate + values.overtime,
    {
      message: "The advance and deductions can't be more than the gross pay",
      path: ["advance"],
    }
  )
