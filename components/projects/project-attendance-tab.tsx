"use client"

import { AttendanceSheet } from "@/components/staff/attendance-sheet"

/** The project details attendance tab. */
export function ProjectAttendanceTab({ projectId }: { projectId: string }) {
  return <AttendanceSheet projectId={projectId} />
}
