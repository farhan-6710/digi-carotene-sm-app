export type LeadStage =
  | "new"
  | "attempting"
  | "contacted"
  | "nurture"
  | "qualified"
  | "meeting"
  | "proposal_sent"
  | "negotiation"
  | "won"
  | "lost"
  | "junk";

export type LeadScore = 1 | 2 | 3 | 4 | 5;

export type TeamMemberRef = { id: string; member_name: string };

/** Picklist values (source, industry, service, lost reason) are stable keys from `crm_picklists`. */
export type Lead = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  phone_e164: string | null;
  industry: string | null;
  lead_score: LeadScore | null;
  stage: LeadStage;
  owner_id: string | null;
  owner: TeamMemberRef | null;
  next_follow_up_at: string | null;
  lost_reason: string | null;
  lost_note: string | null;
  service_interest: string[];
  expected_value_monthly: number | null;
  city: string | null;
  source: string | null;
  campaign: string | null;
  tags: string[];
  address: string | null;
  first_contacted_at: string | null;
  converted_client_id: string | null;
  converted_at: string | null;
  converted_client: { id: string; client_name: string } | null;
  created_by: string | null;
  stage_changed_at: string;
  last_activity_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Create/edit form payload. `ownerId: null` on create lets assignment rules pick. */
export type LeadInput = {
  name: string;
  company: string | null;
  phone: string | null;
  email: string | null;
  source: string | null;
  campaign: string | null;
  stage: LeadStage;
  ownerId: string | null;
  serviceInterest: string[];
  expectedValueMonthly: number | null;
  industry: string | null;
  city: string | null;
  leadScore: LeadScore | null;
  tags: string[];
  lostReason: string | null;
  lostNote: string | null;
};

export type LeadStageHistoryEntry = {
  id: string;
  lead_id: string;
  from_stage: LeadStage | null;
  to_stage: LeadStage;
  changed_by: string | null;
  changed_at: string;
  note: string | null;
  changer: TeamMemberRef | null;
};

export type AuditLogEntry = {
  id: string;
  entity_type: string;
  entity_id: string | null;
  field: string;
  old_value: string | null;
  new_value: string | null;
  actor_id: string | null;
  created_at: string;
  actor: TeamMemberRef | null;
};
