import type {
  AdAccount,
  AdAccountForm,
  OrganicAccount,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";
import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export type GrowthOrganicPlatformToggleProps = {
  value: GrowthPlatform;
  onChange: (platform: GrowthPlatform) => void;
  availablePlatforms: GrowthPlatform[];
  className?: string;
};

export type GrowthAdsPlatformToggleProps = {
  value: AdAccountKind;
  onChange: (platform: AdAccountKind) => void;
  /** When omitted, both Meta and Google stay enabled (connect modal). */
  availablePlatforms?: AdAccountKind[];
  disableUnavailable?: boolean;
  className?: string;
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

export type GoogleAdsCredentialField = {
  field: "developerToken" | "oauthClientId" | "oauthClientSecret" | "oauthRefreshToken";
  label: string;
  editPlaceholder: string;
  newPlaceholder: string;
};

export type OrganicAccountFieldsProps = {
  values: OrganicAccountForm;
  isEditing: boolean;
  onFieldChange: OrganicAccountDialogProps["onFieldChange"];
};

export type AccountClientFieldProps = {
  clientId: string;
  clientName: string;
  placeholder: string;
  onChange: (clientId: string) => void;
};
