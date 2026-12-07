import type { LeadStage } from "@/features/crm/types/types";

export type CrmPicklistType = "source" | "industry" | "service" | "city" | "lost_reason";

export type CrmPicklistItem = {
  id: string;
  type: CrmPicklistType;
  key: string;
  label: string;
  sort_order: number;
  active: boolean;
};

export type StageConfigItem = { key: LeadStage; label: string; visible: boolean };

export type CrmSettings = {
  stage_config: StageConfigItem[];
  fallback_owner_id: string | null;
  follow_up_offset_days: number;
  no_answer_nudge_attempts: number;
};

export type AssignmentRuleConditions = {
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
