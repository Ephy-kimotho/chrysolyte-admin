import { useMutation, useQueryClient } from "@tanstack/react-query"

import { designDeliverablesQueryKey } from "@/hooks/use-design-deliverables"
import * as designApi from "@/lib/api/design"
import { notifyError, notifySuccess } from "@/lib/notify"
import {
  completedDesignDeliverableStatus,
  type DesignDeliverable,
} from "@/lib/types/design"

interface SetDesignDeliverableStatusOptions {
  deliverable: DesignDeliverable
  status: string
}

/** Closes a finished deliverable, or reopens one. */
export function useSetDesignDeliverableStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ deliverable, status }: SetDesignDeliverableStatusOptions) =>
      designApi.setDesignDeliverableStatus(deliverable.id, status),
    onSuccess: (_, { deliverable, status }) => {
      const completed = status === completedDesignDeliverableStatus
      notifySuccess(
        completed ? "Deliverable completed" : "Deliverable reopened",
        completed
          ? `${deliverable.deliverable} is closed off as complete.`
          : `${deliverable.deliverable} is active again.`
      )
      return queryClient.invalidateQueries({
        queryKey: designDeliverablesQueryKey(deliverable.projectId),
      })
    },
    onError: (error, { deliverable, status }) =>
      notifyError(
        status === completedDesignDeliverableStatus
          ? `Couldn't complete ${deliverable.deliverable}`
          : `Couldn't reopen ${deliverable.deliverable}`,
        error
      ),
  })
}
