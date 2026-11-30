"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import * as rolesApi from "@/lib/api/roles"
import { notifyError, notifySuccess } from "@/lib/notify"

export const roleKeys = {
  all: ["roles-admin"] as const,
  list: () => ["roles-admin", "list"] as const,
  detail: (name: string) => ["roles-admin", "detail", name] as const,
  permissions: () => ["roles-admin", "permissions"] as const,
}

export function useAdminRoles() {
  return useQuery({ queryKey: roleKeys.list(), queryFn: rolesApi.listRoles })
}

export function useRoleDetail(name: string | null) {
  return useQuery({
    queryKey: roleKeys.detail(name ?? ""),
    queryFn: () => rolesApi.getRole(name!),
    enabled: Boolean(name),
  })
}

export function usePermissionGroups() {
  return useQuery({
    queryKey: roleKeys.permissions(),
    queryFn: rolesApi.getPermissionGroups,
    staleTime: 5 * 60 * 1000,
  })
}

export function useCreateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: rolesApi.createRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: roleKeys.all })
      notifySuccess("Role created")
    },
    onError: (error) => notifyError("Couldn't create the role", error),
  })
}

export function useUpdateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      name,
      values,
    }: {
      name: string
      values: Parameters<typeof rolesApi.updateRole>[1]
    }) => rolesApi.updateRole(name, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: roleKeys.all })
      notifySuccess("Role updated")
    },
    onError: (error) => notifyError("Couldn't update the role", error),
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: rolesApi.deleteRole,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: roleKeys.all })
      notifySuccess("Role deleted")
    },
    onError: (error) => notifyError("Couldn't delete the role", error),
  })
}

export function useSetRolePermissions() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      name,
      permissionIds,
    }: {
      name: string
      permissionIds: string[]
    }) => rolesApi.setRolePermissions(name, permissionIds),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: roleKeys.all })
      notifySuccess("Permissions saved")
    },
    onError: (error) => notifyError("Couldn't save permissions", error),
  })
}
