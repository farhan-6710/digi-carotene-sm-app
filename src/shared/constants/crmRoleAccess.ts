import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import type { CrmPermission } from "@/shared/types/rbac";

/**
 * Sales CRM permission matrix. Mirrors RLS in migration 108 —
 * the UI uses these only to show/hide actions; the database enforces them.
 */
export const CRM_MATRIX: Record<CrmPermission, TeamMemberRole[]> = {
  viewAllLeads: ["admin", "sales_manager"],
  reassignLeads: ["admin", "sales_manager"],
  deleteLeads: ["admin"],
  importExportLeads: ["admin", "sales_manager"],
  mergeLeads: ["admin", "sales_manager"],
  editCrmSettings: ["admin"],
  viewCrmSettings: ["admin", "sales_manager"],
  viewAuditLog: ["admin"],
  viewTeamSalesNumbers: ["admin", "sales_manager"],
};

/** Roles that can own leads (owner dropdowns, assignment rules). */
export const LEAD_OWNER_ROLES: TeamMemberRole[] = [
  "admin",
  "sales_manager",
  "sales_executive",
];
