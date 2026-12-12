import type { AdminRole } from "@prisma/client";

export type AdminPermission =
  | "VIEW_MEMBERS_GRID"
  | "APPROVE_ELIGIBILITY"
  | "VIEW_CASTE_CERTIFICATE"
  | "VERIFY_UPI_PAYMENT"
  | "VIEW_FINANCE_LEDGER"
  | "ISSUE_CERTIFICATE"
  | "VIEW_VOLUNTEERS"
  | "MANAGE_EVENTS"
  | "VIEW_HELP_CASES"
  | "MANAGE_CONTENT"
  | "APPROVE_TRANSPARENCY"
  | "MANAGE_GRIEVANCES"
  | "EXPORT_MEMBERS_EXCEL"
  | "EXPORT_FINANCE_EXCEL"
  | "EXPORT_VOLUNTEER_EXCEL"
  | "EXPORT_EVENTS_EXCEL"
  | "EXPORT_CASES_EXCEL"
  | "EXPORT_GRIEVANCE_EXCEL"
  | "MANAGE_SETTINGS"
  | "MANAGE_USERS"
  | "VIEW_AUDIT_LOGS";

const ROLE_PERMISSIONS: Record<AdminRole, readonly AdminPermission[]> = {
  SUPER_ADMIN: [
    "VIEW_MEMBERS_GRID",
    "APPROVE_ELIGIBILITY",
    "VIEW_CASTE_CERTIFICATE",
    "VERIFY_UPI_PAYMENT",
    "VIEW_FINANCE_LEDGER",
    "ISSUE_CERTIFICATE",
    "VIEW_VOLUNTEERS",
    "MANAGE_EVENTS",
    "VIEW_HELP_CASES",
    "MANAGE_CONTENT",
    "APPROVE_TRANSPARENCY",
    "MANAGE_GRIEVANCES",
    "EXPORT_MEMBERS_EXCEL",
    "EXPORT_FINANCE_EXCEL",
    "EXPORT_VOLUNTEER_EXCEL",
    "EXPORT_EVENTS_EXCEL",
    "EXPORT_CASES_EXCEL",
    "EXPORT_GRIEVANCE_EXCEL",
    "MANAGE_SETTINGS",
    "MANAGE_USERS",
    "VIEW_AUDIT_LOGS",
  ],
  WEBSITE_COORDINATOR: [
    "VIEW_MEMBERS_GRID",
    "VIEW_VOLUNTEERS",
    "MANAGE_EVENTS",
    "MANAGE_CONTENT",
    "APPROVE_TRANSPARENCY",
    "MANAGE_GRIEVANCES",
    "EXPORT_MEMBERS_EXCEL",
    "EXPORT_VOLUNTEER_EXCEL",
    "EXPORT_EVENTS_EXCEL",
    "EXPORT_GRIEVANCE_EXCEL",
  ],
  CONTENT_EDITOR: ["MANAGE_CONTENT"],
  APPROVER: [
    "VIEW_MEMBERS_GRID",
    "APPROVE_ELIGIBILITY",
    "VIEW_CASTE_CERTIFICATE",
    "VIEW_FINANCE_LEDGER",
    "VIEW_HELP_CASES",
    "APPROVE_TRANSPARENCY",
    "MANAGE_GRIEVANCES",
    "EXPORT_MEMBERS_EXCEL",
    "EXPORT_FINANCE_EXCEL",
    "EXPORT_GRIEVANCE_EXCEL",
    "VIEW_AUDIT_LOGS",
  ],
  PROGRAMME_COORDINATOR: [
    "VIEW_VOLUNTEERS",
    "MANAGE_EVENTS",
    "MANAGE_CONTENT",
    "EXPORT_VOLUNTEER_EXCEL",
    "EXPORT_EVENTS_EXCEL",
  ],
  FINANCE_REVIEWER: [
    // Finance Reviewer verifies UPI payments & triggers certificates,
    // but is strictly blocked from Caste Certificate files and Beneficiary Help Cases.
    "VIEW_MEMBERS_GRID",
    "VERIFY_UPI_PAYMENT",
    "VIEW_FINANCE_LEDGER",
    "ISSUE_CERTIFICATE",
    "EXPORT_MEMBERS_EXCEL",
    "EXPORT_FINANCE_EXCEL",
  ],
  WELFARE_CASEWORKER: [
    // Isolated access to confidential beneficiary help cases only.
    "VIEW_HELP_CASES",
    "EXPORT_CASES_EXCEL",
  ],
};

export function hasPermission(
  role: AdminRole | string,
  permission: AdminPermission,
): boolean {
  const perms = ROLE_PERMISSIONS[role as AdminRole];
  if (!perms) return false;
  return perms.includes(permission);
}

export function getRoleLabel(role: AdminRole | string): string {
  const labels: Record<AdminRole, string> = {
    SUPER_ADMIN: "Super Administrator",
    WEBSITE_COORDINATOR: "Website Coordinator",
    CONTENT_EDITOR: "Content Editor",
    APPROVER: "Approver / Office-Bearer",
    PROGRAMME_COORDINATOR: "Programme Coordinator",
    FINANCE_REVIEWER: "Finance Reviewer",
    WELFARE_CASEWORKER: "Welfare Caseworker",
  };
  return labels[role as AdminRole] ?? role;
}
