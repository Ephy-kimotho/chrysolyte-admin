"use client"

import { axiosInstance } from "@/lib/axios"
import type {
  PermissionGroup,
  PermissionRef,
  Role,
  RoleDetail,
} from "@/lib/types/roles"

type RoleResponse = {
  name: string
  label: string
  description: string | null
  is_project_scoped: boolean
  is_system_default: boolean
  is_active: boolean
  permission_count: number
  user_count: number
  created_at: string
}

function toRole(row: RoleResponse): Role {
  return {
    name: row.name,
    label: row.label,
    description: row.description,
    isProjectScoped: row.is_project_scoped,
    isSystemDefault: row.is_system_default,
    isActive: row.is_active,
    permissionCount: row.permission_count,
    userCount: row.user_count,
    createdAt: row.created_at,
  }
}

export async function listRoles() {
  const response = await axiosInstance.get<RoleResponse[]>("/auth/roles")
  return response.data.map(toRole)
}

export async function getRole(name: string) {
  const response = await axiosInstance.get<
    RoleResponse & {
      permissions: {
        permission_id: string
        module: string
        slug: string
        description: string | null
      }[]
    }
  >(`/auth/roles/${encodeURIComponent(name)}`)
  return {
    ...toRole(response.data),
    permissions: response.data.permissions.map((permission) => ({
      permissionId: permission.permission_id,
      module: permission.module,
      slug: permission.slug,
      description: permission.description,
    })),
  } satisfies RoleDetail
}

export async function getPermissionGroups() {
  const response = await axiosInstance.get<PermissionGroup[]>(
    "/auth/permissions?grouped=true"
  )
  return response.data
}

export async function createRole(values: {
  name: string
  label: string
  description?: string
  isProjectScoped?: boolean
}) {
  const response = await axiosInstance.post<RoleResponse>("/auth/roles", {
    name: values.name,
    label: values.label,
    description: values.description,
    is_project_scoped: values.isProjectScoped ?? false,
  })
  return toRole(response.data)
}

export async function updateRole(
  name: string,
  values: Partial<{
    label: string
    description: string
    isProjectScoped: boolean
    isActive: boolean
  }>
) {
  const response = await axiosInstance.patch<RoleResponse>(
    `/auth/roles/${encodeURIComponent(name)}`,
    {
      label: values.label,
      description: values.description,
      is_project_scoped: values.isProjectScoped,
      is_active: values.isActive,
    }
  )
  return toRole(response.data)
}

export async function deleteRole(name: string) {
  await axiosInstance.delete(`/auth/roles/${encodeURIComponent(name)}`)
}

export async function setRolePermissions(
  name: string,
  permissionIds: string[]
) {
  const response = await axiosInstance.patch<PermissionRef[]>(
    `/auth/roles/${encodeURIComponent(name)}/permissions`,
    { permission_ids: permissionIds }
  )
  return response.data
}
