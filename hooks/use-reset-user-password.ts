"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"

import { resetUserPassword } from "@/lib/api/users"
import { notifyError, notifySuccess } from "@/lib/notify"

export function useResetUserPassword() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      userId,
      password,
    }: {
      userId: string
      password: string
    }) => resetUserPassword(userId, password),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["users"] })
      notifySuccess(
        "Password reset",
        "The user must change it on their next sign-in."
      )
    },
    onError: (error) => notifyError("Couldn't reset the password", error),
  })
}
