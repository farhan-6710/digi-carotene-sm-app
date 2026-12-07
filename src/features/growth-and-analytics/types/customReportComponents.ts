import type { ReactNode } from "react";

import type {
  CustomReportKind,
  CustomReportPeriodId,
} from "@/features/growth-and-analytics/constants/reports/customReport";
import type {
  CustomReportAccountOption,
  CustomReportFormState,
} from "@/features/growth-and-analytics/types/customReport";
import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export type SegmentButtonProps = {
  label: string;
  active: boolean;
  onClick: () => void;
};

export type CustomReportSectionProps = {
  title: string;
  description: ReactNode;
  children: ReactNode;
};

export type CustomReportBuilderFormProps = {
  values: CustomReportFormState;
  accounts: CustomReportAccountOption[];
  isAccountsLoading: boolean;
  accountsEmpty: boolean;
  isGenerating: boolean;
  hasPdf: boolean;
  onKindChange: (kind: CustomReportKind) => void;
  onPlatformChange: (platform: GrowthPlatform | AdAccountKind) => void;
  onAccountsChange: (ids: string[]) => void;
  onPeriodChange: (periodId: CustomReportPeriodId) => void;
  onDateChange: (field: "startDate" | "endDate", value: string) => void;
  onGenerate: () => void;
  onDownload: () => void;
  onOpenEmail: () => void;
};

/** Shared props of the four form steps (each uses what it needs). */
export type CustomReportStepProps = Pick<
  CustomReportBuilderFormProps,
  | "values"
  | "isAccountsLoading"
  | "accountsEmpty"
  | "onKindChange"
  | "onPlatformChange"
  | "onAccountsChange"
  | "onPeriodChange"
  | "onDateChange"
> & {
  platformAccounts: CustomReportAccountOption[];
};

export type CustomReportKindStepProps = Pick<CustomReportStepProps, "values" | "onKindChange">;

export type CustomReportPlatformStepProps = Pick<CustomReportStepProps, "values" | "onPlatformChange">;

export type CustomReportAccountsStepProps = Pick<CustomReportStepProps, "values" | "platformAccounts" | "isAccountsLoading" | "accountsEmpty" | "onAccountsChange">;

export type CustomReportDateStepProps = Pick<CustomReportStepProps, "values" | "onPeriodChange" | "onDateChange">;

export type CustomReportEmailModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isSending: boolean;
  onSend: (emails: string[]) => Promise<void>;
};

export type EmailRecipientChipsProps = {
  emails: string[];
  disabled: boolean;
  onRemove: (email: string) => void;
};
