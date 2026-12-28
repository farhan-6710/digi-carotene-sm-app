// The filters of the audit log. The address of the page and the server use the same names
export const AUDIT_LOG_FILTERS = ["actor", "entity", "action", "from", "to"];

export const AUDIT_ENTITY_OPTIONS = [
  { value: "lead", label: "Lead" },
  { value: "client", label: "Client" },
  { value: "lead_import", label: "Lead import" },
  { value: "lead_export", label: "Lead export" },
  { value: "lead_bulk", label: "Lead bulk action" },
];

// `audit_log.field` values written by triggers / RPCs (migrations 107, 109).
export const AUDIT_ACTION_LABELS = {
  created: "Created",
  deleted: "Deleted",
  restored: "Restored",
  purged: "Purged",
  stage: "Stage",
  owner: "Owner",
  source: "Source",
  expected_value_monthly: "Deal value",
  deal_type: "Deal type",
  website: "Website",
  phone: "Phone",
  email: "Email",
  lifecycle: "Lifecycle",
  retainer_monthly: "Monthly retainer",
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

export const AUDIT_LOG_TABLE = {
  gridClass: "md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_minmax(0,1.6fr)_minmax(0,1fr)]",
  columns: [{ label: "User" }, { label: "Record" }, { label: "Change" }, { label: "Date" }],
};
