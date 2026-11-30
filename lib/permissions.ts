import { isClientUser, type AuthUser } from "@/lib/types/auth"

/**
 * Client-side role checks for the People actions. They only hide controls the
 * API would reject; the people service still enforces every permission.
 */
function hasRole(user: AuthUser | null | undefined, roles: readonly string[]) {
  return (
    user !== null &&
    user !== undefined &&
    !isClientUser(user) &&
    roles.includes(user.role)
  )
}

const kpiRecordingRoles = [
  "director",
  "office",
  "supervisor",
  "projectmanager",
  "design",
] as const

const attendanceRecordingRoles = [
  "director",
  "office",
  "supervisor",
  "projectmanager",
] as const

const wageCreatingRoles = [
  "director",
  "accountant",
  "office",
  "supervisor",
  "projectmanager",
] as const

const wagePayingRoles = ["director", "accountant"] as const
const wageDeletingRoles = ["director", "accountant"] as const
const leaveApprovingRoles = ["director", "office", "projectmanager"] as const
const welfareIssuingRoles = ["director", "office"] as const
const welfareConsumingRoles = [
  "director",
  "office",
  "supervisor",
  "projectmanager",
] as const
const welfareDeletingRoles = ["director", "office"] as const

/** May add or update KPI scores. */
export function canRecordKpi(user: AuthUser | null | undefined) {
  return hasRole(user, kpiRecordingRoles)
}

/** May record a project's daily attendance. */
export function canRecordAttendance(user: AuthUser | null | undefined) {
  return hasRole(user, attendanceRecordingRoles)
}

/** May add weekly wage records. */
export function canCreateWage(user: AuthUser | null | undefined) {
  return hasRole(user, wageCreatingRoles)
}

/** May mark a wage record as paid. */
export function canPayWage(user: AuthUser | null | undefined) {
  return hasRole(user, wagePayingRoles)
}

/** May delete wage records. */
export function canDeleteWage(user: AuthUser | null | undefined) {
  return hasRole(user, wageDeletingRoles)
}

/** May approve a leave request. */
export function canApproveLeave(user: AuthUser | null | undefined) {
  return hasRole(user, leaveApprovingRoles)
}

/** May issue welfare items to staff and record their return. */
export function canIssueWelfare(user: AuthUser | null | undefined) {
  return hasRole(user, welfareIssuingRoles)
}

/** May add consumption entries to the welfare log. */
export function canConsumeWelfare(user: AuthUser | null | undefined) {
  return hasRole(user, welfareConsumingRoles)
}

/** May delete welfare issuances and consumption entries. */
export function canDeleteWelfare(user: AuthUser | null | undefined) {
  return hasRole(user, welfareDeletingRoles)
}
