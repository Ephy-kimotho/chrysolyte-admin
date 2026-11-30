"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2Icon, RefreshCwIcon } from "lucide-react"

import { LoadError } from "@/components/load-error"
import { PageBanner } from "@/components/page-banner"
import {
  TableCard,
  tableCellClassName,
  tableHeadClassName,
} from "@/components/table-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { axiosInstance } from "@/lib/axios"
import { formatDateTime } from "@/lib/format"
import { notifyError, notifySuccess } from "@/lib/notify"

type Notification = {
  notification_id: string
  entity_id: string | null
  entity_ref: string | null
  recipient_email: string | null
  type: string
  subject: string | null
  status: string
  attempts: number
  error_message: string | null
  sent_at: string | null
  created_at: string
}

type Template = {
  template_id: string
  name: string
  description: string | null
  channel: string
  subject: string | null
  body_html: string | null
  body_text: string | null
  variables: string[] | null
  active: boolean
  created_at: string
  updated_at: string
}

type Stats = {
  total: number
  sent: number
  failed: number
  pending: number
  delivery_rate: number
  by_type: { type: string; count: number }[]
}

const keys = {
  history: ["notifications", "history"] as const,
  stats: ["notifications", "stats"] as const,
  templates: ["notifications", "templates"] as const,
}

async function getHistory() {
  const response = await axiosInstance.get<Notification[]>(
    "/notifications/history"
  )
  return response.data
}
async function getStats() {
  const response = await axiosInstance.get<Stats>("/notifications/stats")
  return response.data
}
async function getTemplates() {
  const response = await axiosInstance.get<Template[]>(
    "/notifications/templates"
  )
  return response.data
}
async function retry(id: string) {
  await axiosInstance.post(`/notifications/retry/${id}`)
}
async function updateTemplate(name: string, values: Partial<Template>) {
  const response = await axiosInstance.patch<Template>(
    `/notifications/templates/${encodeURIComponent(name)}`,
    values
  )
  return response.data
}

export function NotificationsView() {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<Template | null>(null)
  const history = useQuery({ queryKey: keys.history, queryFn: getHistory })
  const stats = useQuery({ queryKey: keys.stats, queryFn: getStats })
  const templates = useQuery({ queryKey: keys.templates, queryFn: getTemplates })
  const retryMutation = useMutation({
    mutationFn: retry,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] })
      notifySuccess("Notification retried")
    },
    onError: (error) => notifyError("Couldn't retry the notification", error),
  })
  const saveTemplate = useMutation({
    mutationFn: ({ name, values }: { name: string; values: Partial<Template> }) =>
      updateTemplate(name, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: keys.templates })
      notifySuccess("Template saved")
      setEditing(null)
    },
    onError: (error) => notifyError("Couldn't save the template", error),
  })

  return (
    <div className="flex flex-col gap-4">
      <PageBanner
        title="Notifications"
        description="Delivery history, failed retries and the templates behind every email."
      />
      <Tabs defaultValue="history" className="gap-4">
        <TabsList>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <Stat label="Total" value={stats.data?.total} />
            <Stat label="Sent" value={stats.data?.sent} />
            <Stat label="Failed" value={stats.data?.failed} />
            <Stat
              label="Delivery rate"
              value={stats.data ? `${stats.data.delivery_rate}%` : undefined}
            />
          </div>
          <TableCard
            titleId="notification-history-heading"
            title="Delivery history"
            titleClassName="text-xl text-heading"
          >
            {history.isError ? (
              <LoadError
                error={history.error}
                fallback="We couldn't load the notifications."
                onRetry={() => history.refetch()}
                isRetrying={history.isFetching}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[48rem] text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className={tableHeadClassName}>Created</th>
                      <th className={tableHeadClassName}>Type</th>
                      <th className={tableHeadClassName}>Recipient</th>
                      <th className={tableHeadClassName}>Subject</th>
                      <th className={tableHeadClassName}>Status</th>
                      <th className={tableHeadClassName}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-b">
                    {history.isPending ? (
                      [0, 1, 2].map((row) => (
                        <tr key={row}>
                          {Array.from({ length: 6 }, (_, cell) => (
                            <td key={cell} className={tableCellClassName}>
                              <Skeleton className="h-4 w-20" />
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : (history.data ?? []).length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-2.5 py-8 text-center text-muted-foreground"
                        >
                          No notifications sent yet.
                        </td>
                      </tr>
                    ) : (
                      (history.data ?? []).map((item) => (
                        <tr key={item.notification_id}>
                          <td className={`${tableCellClassName} whitespace-nowrap`}>
                            {formatDateTime(item.created_at)}
                          </td>
                          <td className={tableCellClassName}>{item.type}</td>
                          <td className={tableCellClassName}>
                            {item.recipient_email ?? "—"}
                          </td>
                          <td className={tableCellClassName}>
                            {item.subject ?? "—"}
                          </td>
                          <td className={tableCellClassName}>
                            <StatusBadge status={item.status} />
                          </td>
                          <td className={tableCellClassName}>
                            {item.status === "failed" ||
                            item.status === "pending" ? (
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 rounded-full px-3"
                                disabled={retryMutation.isPending}
                                onClick={() =>
                                  retryMutation.mutate(item.notification_id)
                                }
                              >
                                <RefreshCwIcon />
                                Retry
                              </Button>
                            ) : null}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </TableCard>
        </TabsContent>

        <TabsContent value="templates">
          <TableCard
            titleId="notification-templates-heading"
            title="Email templates"
            titleClassName="text-xl text-heading"
          >
            {templates.isError ? (
              <LoadError
                error={templates.error}
                fallback="We couldn't load the templates."
                onRetry={() => templates.refetch()}
                isRetrying={templates.isFetching}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[40rem] text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className={tableHeadClassName}>Name</th>
                      <th className={tableHeadClassName}>Description</th>
                      <th className={tableHeadClassName}>Channel</th>
                      <th className={tableHeadClassName}>Active</th>
                      <th className={tableHeadClassName}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-b">
                    {templates.isPending ? (
                      [0, 1].map((row) => (
                        <tr key={row}>
                          {Array.from({ length: 5 }, (_, cell) => (
                            <td key={cell} className={tableCellClassName}>
                              <Skeleton className="h-4 w-20" />
                            </td>
                          ))}
                        </tr>
                      ))
                    ) : (
                      (templates.data ?? []).map((template) => (
                        <tr key={template.template_id}>
                          <td className={`${tableCellClassName} font-medium`}>
                            {template.name}
                          </td>
                          <td className={tableCellClassName}>
                            {template.description ?? "—"}
                          </td>
                          <td className={tableCellClassName}>
                            {template.channel}
                          </td>
                          <td className={tableCellClassName}>
                            <Badge
                              className={
                                template.active
                                  ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
                                  : "bg-muted text-muted-foreground"
                              }
                            >
                              {template.active ? "Active" : "Inactive"}
                            </Badge>
                          </td>
                          <td className={tableCellClassName}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-8 rounded-full px-3"
                              onClick={() => setEditing(template)}
                            >
                              Edit
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </TableCard>
        </TabsContent>
      </Tabs>

      <TemplateDialog
        template={editing}
        onOpenChange={(open) => !open && setEditing(null)}
        saving={saveTemplate.isPending}
        onSave={(values) =>
          editing && saveTemplate.mutate({ name: editing.name, values })
        }
      />
    </div>
  )
}

function Stat({ label, value }: { label: string; value?: number | string }) {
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

function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "sent"
      ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
      : status === "failed"
        ? "bg-destructive/10 text-destructive"
        : "bg-muted text-muted-foreground"
  return <Badge className={tone}>{status}</Badge>
}

function TemplateDialog({
  template,
  onOpenChange,
  saving,
  onSave,
}: {
  template: Template | null
  onOpenChange: (open: boolean) => void
  saving: boolean
  onSave: (values: Partial<Template>) => void
}) {
  const [subject, setSubject] = useState("")
  const [html, setHtml] = useState("")
  const [text, setText] = useState("")
  const [active, setActive] = useState(true)

  // Reset the fields whenever a different template opens.
  const [lastId, setLastId] = useState<string | null>(null)
  if (template && template.template_id !== lastId) {
    setLastId(template.template_id)
    setSubject(template.subject ?? "")
    setHtml(template.body_html ?? "")
    setText(template.body_text ?? "")
    setActive(template.active)
  }

  return (
    <Dialog open={Boolean(template)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl gap-0 overflow-y-auto p-0">
        <DialogHeader className="gap-1 border-b px-6 py-5">
          <DialogTitle>Edit template · {template?.name}</DialogTitle>
          <DialogDescription>
            Variables: {(template?.variables ?? []).join(", ") || "none"}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 px-6 py-5">
          <label className="grid gap-2 text-sm">
            <span className="font-medium">Subject</span>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium">HTML body</span>
            <Textarea
              rows={8}
              value={html}
              onChange={(e) => setHtml(e.target.value)}
              className="font-mono text-xs"
            />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium">Text body</span>
            <Textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
            />
            Active
          </label>
        </div>
        <DialogFooter className="border-t px-6 py-4">
          <Button
            variant="outline"
            className="h-10 rounded-xl px-5"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            className="h-10 rounded-xl px-5"
            disabled={saving}
            onClick={() =>
              onSave({
                subject,
                body_html: html,
                body_text: text,
                active,
              })
            }
          >
            {saving && <Loader2Icon className="animate-spin" />}
            Save template
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
