import { axiosInstance } from "@/lib/axios"
import type {
  AttendanceRecord,
  AttendanceResponse,
  RecordAttendancePayload,
} from "@/lib/types/people"

function toAttendanceRecord(record: AttendanceResponse): AttendanceRecord {
  return {
    id: record.attendance_id,
    staffId: record.staff_id,
    projectId: record.project_id,
    date: record.date,
    status: record.status,
    createdAt: record.created_at,
  }
}

/** A project's attendance for one day. */
export async function listAttendance(projectId: string, date: string) {
  const response = await axiosInstance.get<AttendanceResponse[]>(
    `/people/attendance/${encodeURIComponent(projectId)}/${date}`
  )
  return response.data.map(toAttendanceRecord)
}

/**
 * Records or updates one staff member's attendance for a day. The API keeps
 * one record per staff, project and date.
 */
export async function recordAttendance(
  staffId: string,
  projectId: string,
  date: string,
  status: RecordAttendancePayload["status"]
) {
  const payload: RecordAttendancePayload = {
    staff_id: staffId,
    project_id: projectId,
    date,
    status,
  }
  const response = await axiosInstance.post<AttendanceResponse>(
    "/people/attendance",
    payload
  )
  return toAttendanceRecord(response.data)
}
