export const AUDIT_LOG_PAGE_SIZE = 25;
export const ENTITY_HISTORY_LIMIT = 100;

/** URL params for the global audit log filters. */
export const AUDIT_LOG_PARAMS = {
  actor: "actor",
  entity: "entity",
  action: "action",
  from: "from",
  to: "to",
  page: "page",
} as const;

export const AUDIT_ENTITY_OPTIONS = [
  { value: "lead", label: "Lead" },
  { value: "client", label: "Client" },
  { value: "lead_import", label: "Lead import" },
  { value: "lead_export", label: "Lead export" },
  { value: "lead_bulk", label: "Lead bulk action" },
];

/** `audit_log.field` values written by triggers / RPCs (migrations 107, 109). */
export const AUDIT_ACTION_LABELS: Record<string, string> = {
  created: "Created",
  deleted: "Deleted",
  restored: "Restored",
  purged: "Purged",
  stage: "Stage",
  owner: "Owner",
  source: "Source",
  expected_value_monthly: "Expected value",
  phone: "Phone",
  email: "Email",
  lifecycle: "Lifecycle",
  retainer_monthly: "Retainer",
  merged: "Merged",
  converted: "Converted",
  note_deleted: "Note deleted",
  tag: "Tag",
  delete: "Bulk delete",
  restore: "Bulk restore",
  import: "Import",
  export: "Export",
};

export const AUDIT_ACTION_OPTIONS = Object.entries(AUDIT_ACTION_LABELS).map(
  ([value, label]) => ({ value, label }),
);

export const ALL_FILTER_VALUE = "all";
