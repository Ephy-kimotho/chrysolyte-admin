"use client"

import { ApproveLeaveDialog } from "@/components/staff/approve-leave-dialog"
import { CreateLeaveDialog } from "@/components/staff/create-leave-dialog"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { canApproveLeave } from "@/lib/permissions"
import { useAuth } from "@/providers/auth-provider"

/** Leave requests: create one, or approve an existing request by its ID. */
export function LeaveCard() {
  const { user } = useAuth()

  return (
    <Card className="rounded-2xl">
      <CardHeader className="gap-1 px-5">
        <CardTitle className="text-base font-bold text-heading">
          Leave requests
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Request leave for a staff member. Approvers can approve a request with
          its ID; the people service doesn&apos;t return a list yet.
        </p>
        <CardAction className="flex flex-wrap items-center gap-2 self-center">
          <CreateLeaveDialog />
          {canApproveLeave(user) && <ApproveLeaveDialog />}
        </CardAction>
      </CardHeader>
      <CardContent className="px-5">
        <p className="text-sm text-muted-foreground">
          New requests are Pending until an approver approves them.
        </p>
      </CardContent>
    </Card>
  )
}
