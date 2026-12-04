import type { ReactNode } from "react";

import type {
  AssignmentRule,
  AuditLogEntry,
  CrmPicklistItem,
  CrmPicklistType,
} from "@/features/crm/types/types";
import type {
  AssignmentRuleFormValues,
  AuditLogFilters,
  AuditValueLookups,
  SettingsSection,
  SettingsTabId,
  SettingsToggleId,
} from "@/features/settings/types/types";

export type SettingToggleRowProps = {
  id: SettingsToggleId;
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export type SettingsSectionCardProps = {
  section: SettingsSection;
  isToggleEnabled: (id: SettingsToggleId) => boolean;
  onToggleChange: (id: SettingsToggleId, enabled: boolean) => void;
};

export type SettingsTabNavProps = {
  tabs: { id: SettingsTabId; label: string }[];
  activeTab: SettingsTabId;
  onTabChange: (tab: SettingsTabId) => void;
};

export type CrmSettingsCardProps = {
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
};

export type CrmSettingsSectionProps = { readOnly: boolean };

export type ReorderButtonsProps = {
  label: string;
  isFirst: boolean;
  isLast: boolean;
  disabled: boolean;
  onMove: (direction: -1 | 1) => void;
};

export type PicklistEditorCardProps = { type: CrmPicklistType; readOnly: boolean };

export type PicklistItemRowProps = {
  item: CrmPicklistItem;
  isFirst: boolean;
  isLast: boolean;
  disabled: boolean;
  readOnly: boolean;
  onRename: (label: string) => void;
  onSetActive: (active: boolean) => void;
  onMove: (direction: -1 | 1) => void;
};

export type RuleFieldChange = <K extends keyof AssignmentRuleFormValues>(
  field: K,
  value: AssignmentRuleFormValues[K],
) => void;

export type AssignmentRuleConditionFieldsProps = {
  values: AssignmentRuleFormValues;
  onFieldChange: RuleFieldChange;
  disabled: boolean;
};

export type AssignmentRuleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving: boolean;
  values: AssignmentRuleFormValues;
  onFieldChange: RuleFieldChange;
  onSave: () => void;
  memberOptions: { value: string; label: string }[];
};

export type AssignmentRuleRowProps = {
  rule: AssignmentRule;
  readOnly: boolean;
  disabled: boolean;
  memberName: (id: string) => string | undefined;
  onEdit: () => void;
  onDelete: () => void;
  onSetActive: (active: boolean) => void;
};

export type AuditLogRowProps = {
  entry: AuditLogEntry;
  lookups: AuditValueLookups;
  /** Global log: entity name + link. Omitted in a single record's History drawer. */
  entityName?: string;
  showEntity?: boolean;
};

export type AuditLogFiltersBarProps = {
  filters: AuditLogFilters;
  memberOptions: { value: string; label: string }[];
  onChange: (patch: Partial<AuditLogFilters>) => void;
};

export type AuditLogPaginationProps = {
  page: number;
  pageCount: number;
  total: number;
  disabled: boolean;
  onPageChange: (page: number) => void;
};
