"use client"

import { useEffect, useMemo, useState } from "react"
import { Loader2Icon, PencilIcon, PlusIcon, ShieldCheckIcon, Trash2Icon } from "lucide-react"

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
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  useAdminRoles,
  useCreateRole,
  useDeleteRole,
  usePermissionGroups,
  useRoleDetail,
  useSetRolePermissions,
  useUpdateRole,
} from "@/hooks/use-admin-roles"
import type { Role } from "@/lib/types/roles"

export function RolesView() {
  const roles = useAdminRoles()
  const [createOpen, setCreateOpen] = useState(false)
  const [editing, setEditing] = useState<Role | null>(null)
  const [permissionsFor, setPermissionsFor] = useState<Role | null>(null)
  const remove = useDeleteRole()

  return (
    <div className="flex flex-col gap-4">
      <PageBanner
        title="Roles & permissions"
        description="The backend enforces these permissions. Changes reach signed-in users on their next token refresh."
      />
      <TableCard
        titleId="roles-heading"
        title="Roles"
        titleClassName="text-xl text-heading"
        action={
          <Button className="h-10 rounded-xl px-4" onClick={() => setCreateOpen(true)}>
            <PlusIcon />
            New role
          </Button>
        }
      >
        {roles.isError ? (
          <LoadError
            error={roles.error}
            fallback="We couldn't load roles."
            onRetry={() => roles.refetch()}
            isRetrying={roles.isFetching}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-sm">
              <thead>
                <tr className="border-b">
                  <th className={tableHeadClassName}>Role</th>
                  <th className={tableHeadClassName}>Scope</th>
                  <th className={tableHeadClassName}>Users</th>
                  <th className={tableHeadClassName}>Permissions</th>
                  <th className={tableHeadClassName}>Status</th>
                  <th className={`${tableHeadClassName} w-36`}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-b">
                {roles.isPending ? (
                  [0, 1, 2].map((row) => (
                    <tr key={row}>
                      {Array.from({ length: 6 }, (_, cell) => (
                        <td key={cell} className={tableCellClassName}>
                          <Skeleton className="h-4 w-20" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  (roles.data ?? []).map((role) => (
                    <tr key={role.name}>
                      <td className={tableCellClassName}>
                        <p className="font-medium">{role.label}</p>
                        <p className="text-xs text-muted-foreground">{role.name}</p>
                      </td>
                      <td className={tableCellClassName}>
                        {role.isProjectScoped ? "Project" : "Firm-wide"}
                      </td>
                      <td className={`${tableCellClassName} tabular-nums`}>
                        {role.userCount}
                      </td>
                      <td className={`${tableCellClassName} tabular-nums`}>
                        {role.permissionCount}
                      </td>
                      <td className={tableCellClassName}>
                        <Badge
                          className={
                            role.isActive
                              ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {role.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className={`${tableCellClassName} py-2`}>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-full px-3"
                            onClick={() => setEditing(role)}
                          >
                            <PencilIcon />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 rounded-full px-3"
                            onClick={() => setPermissionsFor(role)}
                          >
                            <ShieldCheckIcon />
                            Matrix
                          </Button>
                          {!role.isSystemDefault ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 rounded-full text-muted-foreground hover:text-destructive"
                              aria-label={`Delete ${role.label}`}
                              disabled={remove.isPending}
                              onClick={() => {
                                if (window.confirm(`Delete role “${role.label}”?`)) {
                                  remove.mutate(role.name)
                                }
                              }}
                            >
                              <Trash2Icon />
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </TableCard>

      <RoleFormDialog
        open={createOpen || Boolean(editing)}
        role={editing}
        onOpenChange={(open) => {
          if (!open) {
            setCreateOpen(false)
            setEditing(null)
          }
        }}
      />
      <PermissionsDialog
        role={permissionsFor}
        onOpenChange={(open) => !open && setPermissionsFor(null)}
      />
    </div>
  )
}

function RoleFormDialog({
  open,
  role,
  onOpenChange,
}: {
  open: boolean
  role: Role | null
  onOpenChange: (open: boolean) => void
}) {
  const create = useCreateRole()
  const update = useUpdateRole()
  const [name, setName] = useState("")
  const [label, setLabel] = useState("")
  const [description, setDescription] = useState("")
  const [projectScoped, setProjectScoped] = useState(false)
  const [active, setActive] = useState(true)

  useEffect(() => {
    if (!open) return
    setName(role?.name ?? "")
    setLabel(role?.label ?? "")
    setDescription(role?.description ?? "")
    setProjectScoped(role?.isProjectScoped ?? false)
    setActive(role?.isActive ?? true)
  }, [open, role])

  const pending = create.isPending || update.isPending
  const invalid = !label.trim() || (!role && !name.trim())

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (invalid) return
    if (role) {
      update.mutate(
        {
          name: role.name,
          values: {
            label: label.trim(),
            description: description.trim(),
            isProjectScoped: projectScoped,
            isActive: active,
          },
        },
        { onSuccess: () => onOpenChange(false) }
      )
    } else {
      create.mutate(
        {
          name: name.trim(),
          label: label.trim(),
          description: description.trim() || undefined,
          isProjectScoped: projectScoped,
        },
        { onSuccess: () => onOpenChange(false) }
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-x-hidden p-0">
        <DialogHeader className="gap-1 border-b px-6 py-5">
          <DialogTitle>{role ? "Edit role" : "New role"}</DialogTitle>
          <DialogDescription>
            Roles bundle permissions. System roles cannot be deleted.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate>
          <div className="grid gap-4 px-6 py-5">
            <Field>
              <FieldLabel htmlFor="role-name">Name</FieldLabel>
              <Input
                id="role-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. maintenance"
                disabled={Boolean(role)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="role-label">Display label</FieldLabel>
              <Input
                id="role-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Maintenance Staff"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="role-description">Description</FieldLabel>
              <Textarea
                id="role-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={projectScoped}
                  onChange={(e) => setProjectScoped(e.target.checked)}
                />
                Project-scoped
              </label>
              {role ? (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                  />
                  Active
                </label>
              ) : null}
            </div>
          </div>
          <DialogFooter className="border-t px-6 py-4">
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-xl px-5"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 rounded-xl px-5"
              disabled={pending || invalid}
            >
              {pending && <Loader2Icon className="animate-spin" />}
              {role ? "Save role" : "Create role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function PermissionsDialog({
  role,
  onOpenChange,
}: {
  role: Role | null
  onOpenChange: (open: boolean) => void
}) {
  const groups = usePermissionGroups()
  const detail = useRoleDetail(role?.name ?? null)
  const save = useSetRolePermissions()
  const [selected, setSelected] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (detail.data) {
      setSelected(new Set(detail.data.permissions.map((p) => p.permissionId)))
    }
  }, [detail.data])

  const allPermissions = useMemo(
    () => (groups.data ?? []).flatMap((group) => group.permissions),
    [groups.data]
  )

  function toggle(permissionId: string) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(permissionId)) next.delete(permissionId)
      else next.add(permissionId)
      return next
    })
  }

  return (
    <Dialog open={Boolean(role)} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-3xl gap-0 overflow-y-auto p-0">
        <DialogHeader className="gap-1 border-b px-6 py-5">
          <DialogTitle>Permissions · {role?.label}</DialogTitle>
          <DialogDescription>
            {selected.size} of {allPermissions.length} permissions selected.
          </DialogDescription>
        </DialogHeader>
        {detail.isError || groups.isError ? (
          <div className="px-6 py-5">
            <LoadError
              error={detail.error ?? groups.error}
              fallback="We couldn't load the permission matrix."
              onRetry={() => {
                void detail.refetch()
                void groups.refetch()
              }}
              isRetrying={detail.isFetching || groups.isFetching}
            />
          </div>
        ) : detail.isPending || groups.isPending ? (
          <div className="space-y-3 px-6 py-5">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="space-y-5 px-6 py-5">
            {(groups.data ?? []).map((group) => (
              <section key={group.module}>
                <h3 className="mb-2 font-heading text-sm font-semibold capitalize">
                  {group.module}
                </h3>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {group.permissions.map((permission) => (
                    <label
                      key={permission.permission_id}
                      className="flex items-start gap-2 rounded-lg border px-3 py-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={selected.has(permission.permission_id)}
                        onChange={() => toggle(permission.permission_id)}
                      />
                      <span>
                        <span className="font-mono text-xs">{permission.slug}</span>
                        {permission.description ? (
                          <span className="block text-xs text-muted-foreground">
                            {permission.description}
                          </span>
                        ) : null}
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
        <DialogFooter className="border-t px-6 py-4">
          <Button
            variant="outline"
            className="h-10 rounded-xl px-5"
            onClick={() => onOpenChange(false)}
            disabled={save.isPending}
          >
            Close
          </Button>
          <Button
            className="h-10 rounded-xl px-5"
            disabled={save.isPending || !role}
            onClick={() =>
              role &&
              save.mutate(
                { name: role.name, permissionIds: [...selected] },
                { onSuccess: () => onOpenChange(false) }
              )
            }
          >
            {save.isPending && <Loader2Icon className="animate-spin" />}
            Save permissions
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
