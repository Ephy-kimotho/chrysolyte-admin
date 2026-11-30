"use client"

import { useMemo } from "react"
import { CheckIcon, Loader2Icon, XIcon } from "lucide-react"

import { CreateLeaveDialog } from "@/components/staff/create-leave-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useStaff } from "@/hooks/use-staff"
import {
  useLeaveApprove,
  useLeaveReject,
  useLeaveRequests,
} from "@/hooks/use-leave-requests"
import { canApproveLeave } from "@/lib/permissions"
import type { LeaveRequest } from "@/lib/types/people"
import { useAuth } from "@/providers/auth-provider"

const statusTone: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200",
  Approved:
    "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200",
  Rejected: "bg-destructive/10 text-destructive",
}

/** Leave requests with approve/reject actions for pending ones. */
export function LeaveCard() {
  const { user } = useAuth()
  const leaves = useLeaveRequests()
  const staff = useStaff()
  const staffNames = useMemo(
    () => new Map(staff.data?.map((member) => [member.id, member.fullName])),
    [staff.data]
  )
  const approve = useLeaveApprove()
  const reject = useLeaveReject()
  const canApprove = canApproveLeave(user)

  return (
    <Card className="rounded-2xl">
      <CardHeader className="gap-1 px-5">
        <CardTitle className="text-base font-bold text-heading">
          Leave requests
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Requests submitted through the people service. Approvers can approve
          or reject pending requests here.
        </p>
        <CardAction className="flex flex-wrap items-center gap-2 self-center">
          <CreateLeaveDialog />
        </CardAction>
      </CardHeader>
      <CardContent className="px-5">
        {leaves.isPending ? (
          <p className="py-4 text-sm text-muted-foreground">Loading leave…</p>
        ) : leaves.isError ? (
          <p className="py-4 text-sm text-destructive">
            Couldn&apos;t load leave requests.
          </p>
        ) : (leaves.data ?? []).length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
            No leave requests yet.
          </p>
        ) : (
          <ul className="divide-y">
            {(leaves.data ?? []).slice(0, 8).map((leave) => (
              <LeaveRow
                key={leave.id}
                leave={leave}
                staffName={staffNames.get(leave.staffId) ?? "Staff member"}
                canApprove={canApprove}
                approving={approve.isPending}
                rejecting={reject.isPending}
                onApprove={() => approve.mutate(leave.id)}
                onReject={() => reject.mutate(leave.id)}
              />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

function LeaveRow({
  leave,
  staffName,
  canApprove,
  approving,
  rejecting,
  onApprove,
  onReject,
}: {
  leave: LeaveRequest
  staffName: string
  canApprove: boolean
  approving: boolean
  rejecting: boolean
  onApprove: () => void
  onReject: () => void
}) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="font-medium">{staffName}</p>
        <p className="text-xs text-muted-foreground">
          {leave.type} · {leave.fromDate} to {leave.toDate}
          {leave.reason ? ` · ${leave.reason}` : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge className={statusTone[leave.status] ?? "bg-muted"}>
          {leave.status}
        </Badge>
        {canApprove && leave.status === "Pending" ? (
          <>
            <Button
              size="sm"
              className="h-8 rounded-full px-3"
              disabled={approving || rejecting}
              onClick={onApprove}
            >
              {approving ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <CheckIcon />
              )}
              Approve
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 rounded-full px-3 text-destructive"
              disabled={approving || rejecting}
              onClick={onReject}
            >
              {rejecting ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <XIcon />
              )}
              Reject
            </Button>
          </>
        ) : null}
      </div>
    </li>
  )
}
