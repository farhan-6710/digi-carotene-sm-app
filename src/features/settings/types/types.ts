import type { AuditLogEntry } from "@/features/crm/types/types";

export type SettingsToggleId =
  | "appointment-reminders"
  | "no-show-alerts"
  | "daily-schedule-digest"
  | "patient-outcome-reports"
  | "dark-theme"
  | "compact-sidebar"
  | "auto-save-notes"
  | "anonymized-analytics";

export type SettingsToggle = {
  id: SettingsToggleId;
  label: string;
  description: string;
  defaultEnabled: boolean;
};

export type SettingsSection = {
  id: string;
  title: string;
  description: string;
  toggles: SettingsToggle[];
};

export type SettingsTabId = "general" | "crm" | "audit";

export type SalesNotificationKey =
  | "follow_up_reminders"
  | "overdue_digest"
  | "new_lead_assigned"
  | "email_reminders";

export type SalesNotificationToggle = {
  key: SalesNotificationKey;
  label: string;
  description: string;
};

/** Empty string / null = no filter. Dates are IST calendar days (yyyy-mm-dd). */
export type AuditLogFilters = {
  actorId: string | null;
  entityType: string | null;
  field: string | null;
  from: string | null;
  to: string | null;
};

export type AuditLogPage = {
  rows: AuditLogEntry[];
  total: number;
};

/** Lookups used to turn stored audit values (ids, keys) into readable text. */
export type AuditValueLookups = {
  memberName: (id: string) => string | undefined;
  stageLabel: (key: string) => string;
  sourceLabel: (key: string) => string;
};

export type FollowUpDefaultsValues = {
  offsetDays: string;
  nudgeAttempts: string;
};

export type AssignmentRuleFormValues = {
  name: string;
  sources: string[];
  campaign: string;
  cities: string[];
  services: string[];
  strategy: "round_robin" | "fixed";
  memberIds: string[];
  priority: string;
  active: boolean;
};
