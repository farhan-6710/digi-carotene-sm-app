import type { useStageChangeForm } from "@/features/crm/hooks/useStageChangeForm";
import type { LeadConvertFieldChange, LeadConvertFormValues } from "@/features/crm/types/leadFlowTypes";
import type { Lead, LeadDealType, LeadStage } from "@/features/crm/types/types";

type MemberOptions = { value: string; label: string }[];

export type LeadConvertDialogProps = {
  lead: Lead;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after a successful convert (before navigation). */
  onConverted?: () => void | Promise<void>;
};

export type LeadConvertFieldsProps = {
  values: LeadConvertFormValues;
  onFieldChange: LeadConvertFieldChange;
  memberOptions: MemberOptions;
};

export type LeadConvertMemberSelectProps = {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  noneLabel: string;
  memberOptions: MemberOptions;
  className: string;
};

export type LeadMergeDialogProps = {
  lead: Lead;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMerged: () => Promise<void>;
};

export type LeadMergeFieldRowsProps = {
  lead: Lead;
  other: Lead;
  picked: Record<string, string>;
  onPick: (field: string, value: string) => void;
};

export type LeadStageChangeFieldsProps = {
  form: ReturnType<typeof useStageChangeForm>;
  askLostReason: boolean;
  askExpectedValue: boolean;
  stage: LeadStage | null;
  disabled: boolean;
};

export type LeadDealValueFieldProps = {
  dealType: LeadDealType;
  amount: string;
  required: boolean;
  disabled?: boolean;
  onDealTypeChange: (dealType: LeadDealType) => void;
  onAmountChange: (amount: string) => void;
};
