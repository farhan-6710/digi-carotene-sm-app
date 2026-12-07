import type { LeadDuplicate, LeadOutcome } from "@/features/crm/types/leadActionTypes";
import type { IstDateTime } from "@/features/crm/types/timelineTypes";
import type { LeadNudgeKind } from "@/features/crm/types/leadFlowTypes";
import type { CountryCode } from "libphonenumber-js";
import type { useLeadCloseFlow } from "@/features/crm/hooks/useLeadCloseFlow";

export type LeadPhoneInputProps = {
  id?: string;
  country: CountryCode;
  phone: string;
  onCountryChange: (country: CountryCode) => void;
  onPhoneChange: (phone: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
};

export type LeadFollowUpPickerProps = {
  label?: string;
  value: IstDateTime | null;
  onChange: (value: IstDateTime | null) => void;
  disabled?: boolean;
};

export type LeadDuplicateWarningProps = {
  duplicates: LeadDuplicate[];
};

export type LeadOutcomePickerProps = {
  value: LeadOutcome | null;
  onChange: (outcome: LeadOutcome) => void;
  disabled?: boolean;
};

export type LeadOutcomeDialogProps = {
  open: boolean;
  title: string;
  isSaving?: boolean;
  onCancel: () => void;
  onSubmit: (outcome: LeadOutcome) => void | Promise<void>;
};

export type LeadNudgeDialogProps = {
  open: boolean;
  kind: LeadNudgeKind;
  count: number;
  isSaving?: boolean;
  onNurture: () => void;
  onLost: () => void;
  onDismiss: () => void;
};

export type LeadNextStepDialogProps = {
  open: boolean;
  title?: string;
  isSaving?: boolean;
  /** When set, the follow-up is optional and Cancel closes the dialog. */
  onCancel?: () => void;
  onSave: (value: IstDateTime) => void | Promise<void>;
};

export type LeadCloseFlowDialogsProps = {
  flow: ReturnType<typeof useLeadCloseFlow>;
};

export type CrmSelectOption = { value: string; label: string };

export type LeadSelectFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: CrmSelectOption[];
  placeholder?: string;
  disabled?: boolean;
};
