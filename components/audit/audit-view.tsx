"use client"

import { useState } from "react"
import { DownloadIcon } from "lucide-react"
import { useQuery } from "@tanstack/react-query"

import { LoadError } from "@/components/load-error"
import { PageBanner } from "@/components/page-banner"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { axiosInstance } from "@/lib/axios"
import { saveBlob } from "@/lib/download"
import { formatDateTime } from "@/lib/format"
import { notifyError } from "@/lib/notify"

type AuditEvent = {
  id: number
  created_at: string
  service_name: string
  user_id: string | null
  user_name: string | null
  user_role: string | null
  action: string
  entity: string | null
  entity_id: string | null
  description: string | null
}

type AuditSummary = {
  total_events?: number
  by_service?: Record<string, number>
  by_action?: Record<string, number>
}

type AuthAuditEntry = {
  id: number
  timestamp: string
  username: string | null
  role: string | null
  ip_address: string | null
  action: string
  entity_type: string | null
  entity_id: string | null
}

export function AuditView() {
  const [service, setService] = useState("")
  const [action, setAction] = useState("")
  const [entity, setEntity] = useState("")
  const [limit] = useState(100)

  const query = useQuery({
    queryKey: ["audit", service, action, entity, limit],
    queryFn: async () => {
      const response = await axiosInstance.get<AuditEvent[]>("/audit/events", {
        params: {
          service: service || undefined,
          action: action || undefined,
          entity: entity || undefined,
          limit,
        },
      })
      return response.data
    },
  })
  const summary = useQuery({
    queryKey: ["audit", "summary"],
    queryFn: async () => {
      const response = await axiosInstance.get<AuditSummary>("/audit/summary")
      return response.data
    },
  })
  const authAudit = useQuery({
    queryKey: ["audit", "auth"],
    queryFn: async () => {
      const response = await axiosInstance.get<{
        total: number
        entries: AuthAuditEntry[]
      }>("/auth/audit-log", { params: { limit: 50 } })
      return response.data
    },
  })

  async function exportAuthAudit() {
    try {
      const response = await axiosInstance.get<Blob>("/auth/audit-log/export", {
        responseType: "blob",
      })
      saveBlob(response.data, "auth-audit-log.csv")
    } catch (error) {
      notifyError("Couldn't export the auth audit log", error)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <PageBanner
        title="Audit log"
        description="Immutable events from every service: who changed what, and when."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <Summary label="Total events" value={summary.data?.total_events} />
        <Summary
          label="Services"
          value={
            summary.data?.by_service
              ? Object.keys(summary.data.by_service).length
              : undefined
          }
        />
        <Summary
          label="Actions"
          value={
            summary.data?.by_action
              ? Object.keys(summary.data.by_action).length
              : undefined
          }
        />
      </div>
      <TableCard
        titleId="audit-events-heading"
        title="Events"
        titleClassName="text-xl text-heading"
        action={
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <Input
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="Service"
              className="h-9 w-32"
            />
            <Input
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="Action"
              className="h-9 w-32"
            />
            <Input
              value={entity}
              onChange={(e) => setEntity(e.target.value)}
              placeholder="Entity"
              className="h-9 w-32"
            />
          </div>
        }
      >
        {query.isError ? (
          <LoadError
            error={query.error}
            fallback="We couldn't load the audit log."
            onRetry={() => query.refetch()}
            isRetrying={query.isFetching}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[54rem] text-sm">
              <thead>
                <tr className="border-b">
                  <th className={tableHeadClassName}>Time</th>
                  <th className={tableHeadClassName}>Service</th>
                  <th className={tableHeadClassName}>User</th>
                  <th className={tableHeadClassName}>Action</th>
                  <th className={tableHeadClassName}>Entity</th>
                  <th className={tableHeadClassName}>Description</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-b">
                {query.isPending ? (
                  [0, 1, 2].map((row) => (
                    <tr key={row}>
                      {Array.from({ length: 6 }, (_, cell) => (
                        <td key={cell} className={tableCellClassName}>
                          <Skeleton className="h-4 w-20" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (query.data ?? []).length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-2.5 py-8 text-center text-muted-foreground"
                    >
                      No audit events match these filters.
                    </td>
                  </tr>
                ) : (
                  (query.data ?? []).map((event) => (
                    <tr key={event.id}>
                      <td className={`${tableCellClassName} whitespace-nowrap`}>
                        {formatDateTime(event.created_at)}
                      </td>
                      <td className={tableCellClassName}>
                        {event.service_name}
                      </td>
                      <td className={tableCellClassName}>
                        {event.user_name ?? "System"}
                        {event.user_role ? ` · ${event.user_role}` : ""}
                      </td>
                      <td className={tableCellClassName}>{event.action}</td>
                      <td className={tableCellClassName}>
                        {event.entity ?? "—"}
                        {event.entity_id ? (
                          <span className="block text-xs text-muted-foreground">
                            {event.entity_id}
                          </span>
                        ) : null}
                      </td>
                      <td className={tableCellClassName}>
                        {event.description ?? "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </TableCard>

      <TableCard
        titleId="auth-audit-heading"
        title="Authentication & user events"
        titleClassName="text-xl text-heading"
        action={
          <Button
            variant="outline"
            className="h-9 rounded-full px-4"
            onClick={exportAuthAudit}
          >
            <DownloadIcon />
            Export CSV
          </Button>
        }
      >
        {authAudit.isError ? (
          <LoadError
            error={authAudit.error}
            fallback="We couldn't load authentication events."
            onRetry={() => authAudit.refetch()}
            isRetrying={authAudit.isFetching}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead>
                <tr className="border-b">
                  <th className={tableHeadClassName}>Time</th>
                  <th className={tableHeadClassName}>User</th>
                  <th className={tableHeadClassName}>Action</th>
                  <th className={tableHeadClassName}>Entity</th>
                  <th className={tableHeadClassName}>IP</th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-b">
                {authAudit.isPending ? (
                  [0, 1].map((row) => (
                    <tr key={row}>
                      {Array.from({ length: 5 }, (_, cell) => (
                        <td key={cell} className={tableCellClassName}>
                          <Skeleton className="h-4 w-20" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (authAudit.data?.entries ?? []).length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-2.5 py-8 text-center text-muted-foreground"
                    >
                      No authentication events yet.
                    </td>
                  </tr>
                ) : (
                  (authAudit.data?.entries ?? []).map((entry) => (
                    <tr key={entry.id}>
                      <td className={`${tableCellClassName} whitespace-nowrap`}>
                        {formatDateTime(entry.timestamp)}
                      </td>
                      <td className={tableCellClassName}>
                        {entry.username ?? "System"}
                        {entry.role ? ` · ${entry.role}` : ""}
                      </td>
                      <td className={tableCellClassName}>{entry.action}</td>
                      <td className={tableCellClassName}>
                        {entry.entity_type ?? "—"}
                        {entry.entity_id ? (
                          <span className="block text-xs text-muted-foreground">
                            {entry.entity_id}
                          </span>
                        ) : null}
                      </td>
                      <td className={tableCellClassName}>
                        {entry.ip_address ?? "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </TableCard>
    </div>
  )
}

function Summary({ label, value }: { label: string; value?: number }) {
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 font-heading text-2xl font-bold tabular-nums">
        {value ?? "—"}
      </p>
    </div>
  )
}
