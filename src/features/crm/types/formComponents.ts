import type { LeadDuplicate, LeadOutcome } from "@/features/crm/types/leadActionTypes";
import type { FollowUpDraft, IstDateTime } from "@/features/crm/types/timelineTypes";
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
  note?: string;
  /** Shows the optional note field when set. */
  onNoteChange?: (note: string) => void;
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

export type LeadNextStepDialogProps = {
  open: boolean;
  title?: string;
  description?: string;
  /** The follow-up being changed; a new one starts at tomorrow with no note. */
  initial?: FollowUpDraft;
  isSaving?: boolean;
  /** When set, the follow-up is optional and Cancel closes the dialog. */
  onCancel?: () => void;
  onSave: (value: FollowUpDraft) => void | Promise<void>;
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

export type TagInputProps = {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
};
