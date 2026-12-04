import type { Lead } from "@/features/crm/types/types";

/** Minimal lead for unit tests; override only what a test cares about. */
export function makeTestLead(overrides: Partial<Lead> = {}): Lead {
  return {
    id: "lead-1",
    name: "Asha Rao",
    company: null,
    email: null,
    phone: null,
    phone_e164: null,
    industry: null,
    lead_score: null,
    stage: "new",
    owner_id: null,
    owner: null,
    next_follow_up_at: null,
    lost_reason: null,
    lost_note: null,
    service_interest: [],
    expected_value_monthly: null,
    city: null,
    source: null,
    campaign: null,
    tags: [],
    address: null,
    first_contacted_at: null,
    converted_client_id: null,
    converted_at: null,
    converted_client: null,
    created_by: null,
    stage_changed_at: "2026-12-01T00:00:00.000Z",
    last_activity_at: null,
    deleted_at: null,
    created_at: "2026-12-01T00:00:00.000Z",
    updated_at: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}
