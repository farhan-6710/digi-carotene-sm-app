import type { MeetingDay } from "@/features/crm/types/meetingsTypes";
import type { Lead, LeadStage } from "@/features/crm/types/types";

/** Placeholder records: phantom-ui measures real components filled with these, never shows the text. */
const skeletonLead = (stage: LeadStage, index: number): Lead => ({
  id: `skeleton-${index}`,
  name: "Placeholder name",
  company: "Placeholder company",
  email: "name@example.com",
  phone: "0000000000",
  phone_e164: "+910000000000",
  industry: "industry",
  stage,
  owner_id: "skeleton-owner",
  owner: { id: "skeleton-owner", member_name: "Owner name" },
  next_follow_up_at: "2000-01-01T05:30:00.000Z",
  lost_reason: null,
  lost_note: null,
  service_interest: ["service"],
  expected_value_monthly: 10000,
  deal_type: "retainer",
  website: "example.com",
  city: "City",
  source: "source",
  source_detail: null,
  source_url: null,
  campaign: "Campaign",
  tags: ["tag"],
  address: "Street address",
  first_contacted_at: null,
  converted_client_id: null,
  converted_at: null,
  converted_client: null,
  created_by: null,
  stage_changed_at: "2000-01-01T05:30:00.000Z",
  last_activity_at: "2000-01-01T05:30:00.000Z",
  deleted_at: null,
  created_at: "2000-01-01T05:30:00.000Z",
  updated_at: "2000-01-01T05:30:00.000Z",
});

const SKELETON_STAGES: LeadStage[] = ["new", "new", "attempting", "contacted", "contacted", "qualified", "meeting", "proposal_sent"];

export const SKELETON_LEADS: Lead[] = SKELETON_STAGES.map(skeletonLead);

/** `count` placeholder leads (stages cycle), e.g. to fill the leads table while it loads. */
export function buildSkeletonLeads(count: number): Lead[] {
  return Array.from({ length: count }, (_, index) => skeletonLead(SKELETON_STAGES[index % SKELETON_STAGES.length], index));
}

export const SKELETON_MEETING_DAY: MeetingDay = {
  date: "2000-01-01",
  meetings: [1, 2, 3].map((index) => ({
    id: `skeleton-meeting-${index}`,
    lead_id: "skeleton",
    title: "Meeting title",
    description: null,
    status: "pending",
    from_date: "2000-01-01",
    from_time: "11:00 AM",
    to_date: "2000-01-01",
    to_time: "11:30 AM",
    venue: "online",
    owner_id: "skeleton-owner",
    created_by: null,
    attendee_ids: [],
    reminder_minutes: null,
    meeting_link: null,
    outcome: null,
    completed_at: null,
    created_at: "2000-01-01T05:30:00.000Z",
    updated_at: "2000-01-01T05:30:00.000Z",
    lead: { id: "skeleton", name: "Placeholder name", phone_e164: null, stage: "meeting", deleted_at: null },
  })),
};

/** Placeholder titles for the Overview loading state. */
export const SKELETON_SALES_KPIS = ["New leads", "Won", "Win rate", "Won value", "Speed to lead", "Sales cycle"];
export const SKELETON_SALES_CHARTS = ["Funnel", "Lost reasons"];
export const SKELETON_SALES_TABLES = ["Source performance", "Rep activity", "Activity"];
