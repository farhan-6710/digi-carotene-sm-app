import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";

export type LeadFollowUpStatus = "pending" | "didnt_respond" | "done";

export type LeadFollowUp = {
  id: string;
  lead_id: string;
  follow_up_date: string;
  follow_up_time: string;
  status: LeadFollowUpStatus;
  note: string | null;
  due_at: string | null;
  outcome: LeadOutcome | null;
  owner_id: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateLeadFollowUpInput = {
  followUpDate: string;
  followUpTime: string;
  status: LeadFollowUpStatus;
  note?: string | null;
  outcome?: LeadOutcome | null;
};

export type UpdateLeadFollowUpInput = Partial<CreateLeadFollowUpInput>;
