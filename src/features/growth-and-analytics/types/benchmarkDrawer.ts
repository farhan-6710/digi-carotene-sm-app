import type { ReactNode } from "react";

import type {
  AutoBenchmarkPreview,
  BenchmarkMethod,
  BenchmarkMode,
  BenchmarkValues,
  CampaignKpiKey,
} from "@/features/growth-and-analytics/types/benchmarks";
import type { CampaignMetricRow } from "@/features/growth-and-analytics/types/campaigns";
import type { CampaignLearningView } from "@/features/growth-and-analytics/types/learning";
import type { CampaignBenchmarkFormInput } from "@/features/growth-and-analytics/types/learningHooks";

/** What the drawer hands to `onSave`; the learning hook adds account, scope and approval fields. */
export type BenchmarkSaveFields = CampaignBenchmarkFormInput;

export type SetBenchmarkDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  view: CampaignLearningView;
  dailyRows: CampaignMetricRow[];
  onSave: (input: BenchmarkSaveFields) => Promise<void>;
};

export type SetBenchmarkFormProps = {
  view: CampaignLearningView;
  dailyRows: CampaignMetricRow[];
  onSave: SetBenchmarkDrawerProps["onSave"];
  onClose: () => void;
};

export type BenchmarkFormState = {
  mode: BenchmarkMode;
  method: BenchmarkMethod;
  windowDays: number;
  lookbackDays: number;
  minResults: number;
  reason: string;
  agreedWith: string;
  agreedOn: string;
  autoAdvance: boolean;
  suggestUpdates: boolean;
};

export type LearningFormFieldProps = {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  hint?: string;
};

export type LearningFormFieldChange = <Field extends keyof BenchmarkFormState>(
  field: Field,
  value: BenchmarkFormState[Field],
) => void;

/** Form sections read the shared values object and report edits through `onFieldChange`. */
export type BenchmarkFormSectionProps = {
  values: BenchmarkFormState;
  onFieldChange: LearningFormFieldChange;
};

export type BenchmarkAutoSettingsProps = BenchmarkFormSectionProps & {
  previewStatus: AutoBenchmarkPreview["status"];
};

export type BenchmarkPreviewTableProps = {
  view: CampaignLearningView;
  mode: BenchmarkMode;
  kpiKeys: CampaignKpiKey[];
  current7d: BenchmarkValues;
  previewValues: BenchmarkValues;
  manualValues: BenchmarkValues;
  onManualValuesChange: (update: (prev: BenchmarkValues) => BenchmarkValues) => void;
  preview: AutoBenchmarkPreview;
};

export type BenchmarkTargetCellProps = {
  kpiKey: CampaignKpiKey;
  mode: BenchmarkMode;
  target: number | null;
  freqRange: { min: number; max: number } | null;
  manualValues: BenchmarkValues;
  onManualValuesChange: BenchmarkPreviewTableProps["onManualValuesChange"];
};
