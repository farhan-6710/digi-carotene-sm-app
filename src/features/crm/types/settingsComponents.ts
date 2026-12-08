import type { ReactNode } from "react";

import type {
  CrmPicklistItem,
  CrmPicklistType,
  CrmSettingsSection,
  CrmSettingsSectionId,
} from "@/features/crm/types/settingsTypes";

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
  onSetCategory: (category: string) => void;
  onSetActive: (active: boolean) => void;
  onMove: (direction: -1 | 1) => void;
};

export type CrmSettingsRailProps = {
  sections: CrmSettingsSection[];
  activeId: CrmSettingsSectionId;
  onSelect: (id: CrmSettingsSectionId) => void;
};

export type CrmSettingsContentProps = { sectionId: CrmSettingsSectionId };
