import type { Metadata } from "next"

import { StaffAttendanceView } from "@/components/staff/staff-attendance-view"

export const metadata: Metadata = {
  title: "Project attendance · Chrysolyte FirmControl",
}

export default function StaffAttendancePage() {
  return <StaffAttendanceView />
}
