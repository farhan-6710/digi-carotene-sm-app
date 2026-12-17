import type {
  AdAccount,
  AdAccountForm,
  OrganicAccount,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";
import type { GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export type GrowthAdsPlatformToggleProps = {
  value: AdAccountKind;
  onChange: (platform: AdAccountKind) => void;
};

export type OrganicAccountsListProps = {
  accounts: OrganicAccount[];
  isLoading?: boolean;
  onAdd: () => void;
  onEdit: (account: OrganicAccount) => void;
};

export type AdAccountsListProps = {
  accounts: AdAccount[];
  isLoading?: boolean;
  onAdd: () => void;
  onEdit: (account: AdAccount) => void;
};

export type OrganicAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: OrganicAccountForm;
  onFieldChange: <Field extends keyof OrganicAccountForm>(
    field: Field,
    value: OrganicAccountForm[Field],
  ) => void;
  onSave: () => void;
  onDelete?: () => void;
};

export type AdAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: AdAccountForm;
  onFieldChange: <Field extends keyof AdAccountForm>(
    field: Field,
    value: AdAccountForm[Field],
  ) => void;
  onSave: () => void;
  onDelete?: () => void;
};

export type AccountDialogFooterProps = {
  isEditing: boolean;
  isSaving: boolean;
  canSave: boolean;
  canRemove: boolean;
  onRemove: () => void;
  onSave: () => void;
};

export type AdAccountFieldsProps = {
  values: AdAccountForm;
  isEditing: boolean;
  onFieldChange: AdAccountDialogProps["onFieldChange"];
};

export type OrganicAccountFieldsProps = {
  values: OrganicAccountForm;
  onFieldChange: OrganicAccountDialogProps["onFieldChange"];
};

export type AccountClientFieldProps = {
  clientId: string;
  clientName: string;
  placeholder: string;
  onChange: (clientId: string) => void;
};

export type GrowthNoAccountsEmptyProps = {
  /** Organic pages vs Campaign Analytics copy. */
  accountKind?: "organic" | "ads";
};

export type GrowthAdsAnalyticsComingSoonProps = {
  platform: AdAccountKind;
};

export type GrowthPlatformComingSoonProps = {
  platform: GrowthPlatform;
  /** "dashboard" | "content" — tweaks the empty-state copy. */
  surface?: "dashboard" | "content";
};
