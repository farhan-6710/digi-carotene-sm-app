import type { LeadStage } from "@/features/crm/types/types";

export type LeadImportField =
  | "name"
  | "phone"
  | "email"
  | "company"
  | "city"
  | "source"
  | "campaign"
  | "industry"
  | "service";

/** Import field → index of the file column it reads from (null = not mapped). */
export type LeadImportMapping = Record<LeadImportField, number | null>;

export type LeadImportDuplicateMode = "skip" | "update" | "create";

/** Columns written to `leads` for one imported row (owner left empty for assignment rules). */
export type LeadImportColumns = {
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  phone_e164: string | null;
  city: string | null;
  source: string | null;
  campaign: string | null;
  industry: string | null;
  service_interest: string[];
  stage: LeadStage;
};

export type LeadImportRow = {
  rowNumber: number;
  raw: string[];
  columns: LeadImportColumns;
  errors: string[];
  /** Existing lead with the same phone/email, or "file" for an earlier row in this file. */
  duplicateOf: string | null;
};

export type LeadImportFailure = { rowNumber: number; raw: string[]; error: string };

export type LeadImportSummary = {
  created: number;
  updated: number;
  skipped: number;
  failed: LeadImportFailure[];
};

/** Label or key (lower case) → picklist key, per type. */
export type PicklistLookup = Record<"source" | "industry" | "service", Map<string, string>>;
