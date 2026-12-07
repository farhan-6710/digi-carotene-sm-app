import type { LeadStage } from "@/features/crm/types/types";

export type LeadDuplicate = {
  kind: "lead" | "client";
  id: string;
  name: string;
  stage: LeadStage | null;
  owner_name: string | null;
};

export type LeadBulkAction = "stage" | "owner" | "tag" | "delete" | "restore";

export type LeadOutcome =
  | "connected"
  | "no_answer"
  | "busy_call_back"
  | "wrong_number"
  | "not_interested";

export type ConvertProjectType = "social" | "ads" | "website";

export type ConvertLeadInput = {
  leadId: string;
  existingClientId: string | null;
  client: {
    client_name: string;
    primary_contact_name: string | null;
    mobile_number: string | null;
    email: string | null;
    website_name: string | null;
    services: string[];
    retainer_monthly: number | null;
    account_owner_id: string | null;
  };
  project: { type: ConvertProjectType; project_name: string; manager_id: string } | null;
};

export type UpdateLeadAddressInput = {
  address: string | null;
};

/** Inline edits from the board, detail header and bulk-free single actions. */
export type LeadPatch = Partial<{
  stage: LeadStage;
  owner_id: string;
  lost_reason: string | null;
  lost_note: string | null;
  expected_value_monthly: number | null;
  lead_score: number | null;
  tags: string[];
}>;
