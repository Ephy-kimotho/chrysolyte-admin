export type Role = {
  name: string
  label: string
  description: string | null
  isProjectScoped: boolean
  isSystemDefault: boolean
  isActive: boolean
  permissionCount: number
  userCount: number
  createdAt: string
}

export type PermissionRef = {
  permissionId: string
  module: string
  slug: string
  description: string | null
}

export type PermissionGroup = {
  module: string
  permissions: { permission_id: string; slug: string; description: string | null }[]
}

export type RoleDetail = Role & { permissions: PermissionRef[] }
