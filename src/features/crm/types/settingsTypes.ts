import type { LucideIcon } from "lucide-react";

import type { CrmPermission } from "@/shared/types/rbac";
import type { LeadStage } from "@/features/crm/types/types";

export type CrmPicklistType = "source" | "industry" | "service" | "city" | "lost_reason";

export type CrmPicklistItem = {
  id: string;
  type: CrmPicklistType;
  key: string;
  label: string;
  sort_order: number;
  active: boolean;
  /** Source: channel. Lost reason: which closed stage offers it. */
  category: string | null;
};

/** `probability` = win % used for the weighted pipeline. */
export type StageConfigItem = { key: LeadStage; label: string; visible: boolean; probability: number };

/** What CrmConfigProvider loads once for every CRM screen. */
export type CrmConfigData = { picklists: CrmPicklistItem[]; settings: CrmSettings };

export type CrmSettings = {
  stage_config: StageConfigItem[];
  fallback_owner_id: string | null;
  follow_up_offset_days: number;
  no_answer_nudge_attempts: number;
  cold_after_days: number;
};

type AssignmentRuleConditions = {
  sources?: string[];
  campaign?: string;
  cities?: string[];
  services?: string[];
};

export type AssignmentRule = {
  id: string;
  name: string;
  conditions: AssignmentRuleConditions;
  strategy: "round_robin" | "fixed";
  member_ids: string[];
  active: boolean;
  priority: number;
};

export type CrmSavedView = { id: string; name: string; query: string };

export type LeadsViewMode = "list" | "board";

export type CrmUserPreferences = {
  lead_columns: string[];
  leads_view: LeadsViewMode;
  follow_up_reminders: boolean;
  overdue_digest: boolean;
  new_lead_assigned: boolean;
  email_reminders: boolean;
};

export type FollowUpDefaultsValues = {
  offsetDays: string;
  nudgeAttempts: string;
  coldDays: string;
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

export type SalesNotificationKey = "new_lead_assigned";

export type SalesNotificationToggle = {
  key: SalesNotificationKey;
  label: string;
  description: string;
};

export type CrmSettingsSectionId =
  | "pipeline"
  | CrmPicklistType
  | "assignment"
  | "alerts"
  | "import";

export type CrmSettingsSection = {
  id: CrmSettingsSectionId;
  label: string;
  Icon: LucideIcon;
  access: CrmPermission | null;
};
