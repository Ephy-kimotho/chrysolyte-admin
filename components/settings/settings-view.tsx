"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2Icon, SaveIcon, Trash2Icon } from "lucide-react"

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
import { notifyError, notifySuccess } from "@/lib/notify"

type Settings = Record<string, string>

const settingsKey = ["firm-settings"] as const

async function fetchSettings() {
  const response = await axiosInstance.get<Settings>("/firmcontrol/settings")
  return response.data
}

async function saveSetting({ key, value }: { key: string; value: string }) {
  const response = await axiosInstance.patch<{ key: string; value: string }>(
    `/firmcontrol/settings/${encodeURIComponent(key)}`,
    { value }
  )
  return response.data
}

async function removeSetting(key: string) {
  await axiosInstance.delete(`/firmcontrol/settings/${encodeURIComponent(key)}`)
}

export function SettingsView() {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: settingsKey, queryFn: fetchSettings })
  const save = useMutation({
    mutationFn: saveSetting,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: settingsKey })
      notifySuccess("Setting saved")
    },
    onError: (error) => notifyError("Couldn't save the setting", error),
  })
  const remove = useMutation({
    mutationFn: removeSetting,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: settingsKey })
      notifySuccess("Setting removed")
    },
    onError: (error) => notifyError("Couldn't remove the setting", error),
  })

  const entries = Object.entries(query.data ?? {})

  return (
    <div className="flex flex-col gap-4">
      <PageBanner
        title="Firm settings"
        description="Workspace-wide values used by the firm's services and notifications."
      />
      {query.isPending ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : query.isError ? (
        <LoadError
          error={query.error}
          fallback="We couldn't load the settings."
          onRetry={() => query.refetch()}
          isRetrying={query.isFetching}
        />
      ) : entries.length === 0 ? (
        <p className="rounded-2xl border border-dashed px-5 py-10 text-center text-sm text-muted-foreground">
          No settings defined.
        </p>
      ) : (
        <TableCard
          titleId="settings-heading"
          title="Configuration"
          titleClassName="text-xl text-heading"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr className="border-b">
                  <th className={tableHeadClassName}>Key</th>
                  <th className={tableHeadClassName}>Value</th>
                  <th className={`${tableHeadClassName} w-28`}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-b">
                {entries.map(([key, value]) => (
                  <SettingRow
                    key={key}
                    settingKey={key}
                    value={value}
                    saving={save.isPending && save.variables?.key === key}
                    removing={remove.isPending && remove.variables === key}
                    onSave={(next) => save.mutate({ key, value: next })}
                    onRemove={() => {
                      if (window.confirm(`Remove the "${key}" setting?`)) {
                        remove.mutate(key)
                      }
                    }}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </TableCard>
      )}
    </div>
  )
}

function SettingRow({
  settingKey,
  value,
  saving,
  removing,
  onSave,
  onRemove,
}: {
  settingKey: string
  value: string
  saving: boolean
  removing: boolean
  onSave: (value: string) => void
  onRemove: () => void
}) {
  const [draft, setDraft] = useState(value)
  const dirty = draft !== value

  return (
    <tr>
      <td className={`${tableCellClassName} font-mono text-xs font-medium`}>
        {settingKey}
      </td>
      <td className={tableCellClassName}>
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="h-10 max-w-lg rounded-xl"
        />
      </td>
      <td className={`${tableCellClassName} py-2`}>
        <div className="flex justify-end gap-1">
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-full px-3"
            disabled={saving || !dirty}
            onClick={() => onSave(draft)}
          >
            {saving ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <SaveIcon />
            )}
            Save
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-9 rounded-full text-muted-foreground hover:text-destructive"
            disabled={removing}
            aria-label={`Remove ${settingKey}`}
            onClick={onRemove}
          >
            {removing ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <Trash2Icon />
            )}
          </Button>
        </div>
      </td>
    </tr>
  )
}
