"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  approveLeave,
  listLeave,
  rejectLeave,
} from "@/lib/api/leave"
import { notifyError, notifySuccess } from "@/lib/notify"

export const leaveKeys = {
  all: ["people", "leave"] as const,
  list: (status?: string) => ["people", "leave", status ?? "all"] as const,
}

export function useLeaveRequests(status?: string) {
  return useQuery({
    queryKey: leaveKeys.list(status),
    queryFn: () => listLeave({ status }),
  })
}

function useLeaveDecision(action: "approve" | "reject") {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (leaveId: string) =>
      action === "approve" ? approveLeave(leaveId) : rejectLeave(leaveId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: leaveKeys.all })
      notifySuccess(action === "approve" ? "Leave approved" : "Leave rejected")
    },
    onError: (error) =>
      notifyError(
        action === "approve"
          ? "Couldn't approve the leave"
          : "Couldn't reject the leave",
        error
      ),
  })
}

export function useLeaveApprove() {
  return useLeaveDecision("approve")
}

export function useLeaveReject() {
  return useLeaveDecision("reject")
}
