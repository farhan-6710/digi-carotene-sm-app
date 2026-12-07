/** Team portal RBAC types. Matrix: shared/constants/roleAccess.ts; checks: shared/utils/rbac.ts. */

export type RbacResource =
  | "team"
  | "clients"
  | "projects"
  | "posts"
  | "productionPlans"
  | "tasks"
  | "leads"
  | "crm";

export type RbacAction = "create" | "read" | "update" | "delete";
export type Permission = `${RbacResource}.${RbacAction}`;
export type AccessLevel = "none" | "read" | "full";

export type RoleAccess = Record<RbacResource, AccessLevel> & {
  /** true = whole agency list; false = only assigned rows */
  seeAllProjects: boolean;
  seeAllProductionPlans: boolean;
  /** SM executive: edit project social URLs without full project edit */
  socialsOnly: boolean;
};

/** Sales CRM permissions (spec E7-S1). */
export type CrmPermission =
  | "viewAllLeads"
  | "reassignLeads"
  | "deleteLeads"
  | "importExportLeads"
  | "mergeLeads"
  | "editCrmSettings"
  | "viewCrmSettings"
  | "viewAuditLog"
  | "viewTeamSalesNumbers";
