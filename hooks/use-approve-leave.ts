import { useMutation } from "@tanstack/react-query"

import * as leaveApi from "@/lib/api/leave"
import { notifyError, notifySuccess } from "@/lib/notify"

interface ApproveLeaveOptions {
  leaveId: string
}

/** Approves a leave request by its ID. */
export function useApproveLeave() {
  return useMutation({
    mutationFn: ({ leaveId }: ApproveLeaveOptions) =>
      leaveApi.approveLeave(leaveId),
    onSuccess: (leave) => {
      notifySuccess(
        "Leave approved",
        `${leave.type} leave from ${leave.fromDate} to ${leave.toDate} is approved.`
      )
    },
    onError: (error) =>
      notifyError("Couldn't approve the leave request", error),
  })
}
