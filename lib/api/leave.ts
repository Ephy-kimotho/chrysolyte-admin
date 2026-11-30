import { axiosInstance } from "@/lib/axios"
import type {
  CreateLeaveFormValues,
  CreateLeavePayload,
  LeaveRequest,
  LeaveResponse,
} from "@/lib/types/people"

function toLeaveRequest(leave: LeaveResponse): LeaveRequest {
  return {
    id: leave.leave_id,
    staffId: leave.staff_id,
    type: leave.type,
    fromDate: leave.from_date,
    toDate: leave.to_date,
    reason: leave.reason,
    approvedBy: leave.approved_by,
    status: leave.status,
    createdAt: leave.created_at,
  }
}

/** Requests leave for a staff member. The request starts as Pending. */
export async function createLeave(values: CreateLeaveFormValues) {
  const payload: CreateLeavePayload = {
    staff_id: values.staffId,
    type: values.type,
    from_date: values.fromDate,
    to_date: values.toDate,
    reason: values.reason,
  }
  const response = await axiosInstance.post<LeaveResponse>(
    "/people/leave",
    payload
  )
  return toLeaveRequest(response.data)
}

/** Approves a pending leave request by its ID. */
export async function approveLeave(leaveId: string) {
  const response = await axiosInstance.post<LeaveResponse>(
    `/people/leave/${encodeURIComponent(leaveId)}/approve`
  )
  return toLeaveRequest(response.data)
}
