import { toE164 } from "@/features/crm/utils/leadPhoneUtils";
import type { LeadInput } from "@/features/crm/types/types";

/** Form input → `leads` columns (owner is added by the caller). */
export function toLeadColumns(input: LeadInput) {
  const phone = input.phone?.trim() || null;
  return {
    name: input.name.trim(),
    company: input.company?.trim() || null,
    email: input.email?.trim().toLowerCase() || null,
    phone,
    phone_e164: toE164(phone),
    source: input.source,
    campaign: input.campaign?.trim() || null,
    stage: input.stage,
    service_interest: input.serviceInterest,
    expected_value_monthly: input.expectedValueMonthly,
    deal_type: input.dealType,
    website: input.website?.trim() || null,
    industry: input.industry,
    city: input.city?.trim() || null,
    tags: input.tags,
    lost_reason: input.lostReason,
    lost_note: input.lostNote?.trim() || null,
  };
}
