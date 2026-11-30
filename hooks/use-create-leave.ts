import { useMutation } from "@tanstack/react-query"

import * as leaveApi from "@/lib/api/leave"
import { notifyError, notifySuccess } from "@/lib/notify"
import type { CreateLeaveFormValues } from "@/lib/types/people"

interface CreateLeaveOptions {
  data: CreateLeaveFormValues
  /** For the success message. */
  staffName: string
}

/** Requests leave for a staff member. It starts as Pending. */
export function useCreateLeave() {
  return useMutation({
    mutationFn: ({ data }: CreateLeaveOptions) => leaveApi.createLeave(data),
    onSuccess: (leave, { staffName }) => {
      notifySuccess(
        "Leave requested",
        `${staffName}'s request (${leave.id}) is pending approval.`
      )
    },
    onError: (error, { staffName }) =>
      notifyError(`Couldn't request leave for ${staffName}`, error),
  })
}
