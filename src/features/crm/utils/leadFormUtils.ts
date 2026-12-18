import { DEFAULT_LEAD_STAGE } from "@/features/crm/constants/leadStages";
import type { Lead, LeadInput } from "@/features/crm/types/types";
import type { LeadFormValues } from "@/features/crm/types/leadFlowTypes";
import { isoToIstDateTime } from "@/features/crm/utils/istDateUtils";
import { defaultFollowUp } from "@/features/crm/utils/leadFollowUpPickUtils";
import { DEFAULT_PHONE_COUNTRY, isValidEmail, isValidPhone } from "@/features/crm/utils/leadPhoneUtils";
import {
  isOpenStage,
  needsExpectedValue,
  needsLostReason,
} from "@/features/crm/utils/leadStageUtils";
import { joinPhone, splitPhone } from "@/features/crm/utils/phoneCountryUtils";

export function emptyLeadFormValues(ownerId: string, followUpOffsetDays: number): LeadFormValues {
  return {
    name: "",
    company: "",
    phoneCountry: DEFAULT_PHONE_COUNTRY,
    phone: "",
    email: "",
    website: "",
    source: "",
    campaign: "",
    stage: DEFAULT_LEAD_STAGE,
    ownerId,
    followUp: defaultFollowUp(followUpOffsetDays),
    followUpNote: "",
    serviceInterest: [],
    expectedValue: "",
    dealType: "retainer",
    industry: "",
    city: "",
    tags: [],
    firstNote: "",
    lostReason: "",
    lostNote: "",
  };
}

export function leadToFormValues(lead: Lead): LeadFormValues {
  const phone = splitPhone(lead.phone);
  return {
    name: lead.name,
    company: lead.company ?? "",
    phoneCountry: phone.country,
    phone: phone.national,
    email: lead.email ?? "",
    website: lead.website ?? "",
    source: lead.source ?? "",
    campaign: lead.campaign ?? "",
    stage: lead.stage,
    ownerId: lead.owner_id ?? "",
    followUp: lead.next_follow_up_at ? isoToIstDateTime(lead.next_follow_up_at) : null,
    followUpNote: "",
    serviceInterest: lead.service_interest ?? [],
    expectedValue: lead.expected_value_monthly === null ? "" : String(lead.expected_value_monthly),
    dealType: lead.deal_type,
    industry: lead.industry ?? "",
    city: lead.city ?? "",
    tags: lead.tags ?? [],
    firstNote: "",
    lostReason: lead.lost_reason ?? "",
    lostNote: lead.lost_note ?? "",
  };
}

function parseAmount(text: string): number | null {
  const trimmed = text.trim();
  return trimmed === "" ? null : Number(trimmed);
}

/** First problem found, or null when the form can be saved. */
export function validateLeadForm(values: LeadFormValues): string | null {
  if (!values.name.trim()) return "Lead name is required.";
  const phone = values.phone.trim();
  const email = values.email.trim();
  if (!phone && !email) return "Add a phone number or an email.";
  if (phone && !isValidPhone(phone, values.phoneCountry)) return "Enter a valid phone number.";
  if (email && !isValidEmail(email)) return "Enter a valid email address.";
  if (!values.source) return "Source is required.";
  if (!values.ownerId) return "Owner is required.";
  if (isOpenStage(values.stage) && !values.followUp?.date) {
    return "Pick the next follow-up date.";
  }
  if (needsLostReason(values.stage) && !values.lostReason) return "Lost reason is required.";

  const amount = parseAmount(values.expectedValue);
  if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
    return "Deal value must be a positive number.";
  }
  if (needsExpectedValue(values.stage) && amount === null) {
    return "Deal value is required from Proposal Sent onward.";
  }
  return null;
}

export function toLeadInput(values: LeadFormValues): LeadInput {
  const lost = needsLostReason(values.stage);
  return {
    name: values.name,
    company: values.company,
    phone: joinPhone(values.phoneCountry, values.phone),
    email: values.email,
    source: values.source || null,
    campaign: values.campaign,
    stage: values.stage,
    ownerId: values.ownerId || null,
    serviceInterest: values.serviceInterest,
    expectedValueMonthly: parseAmount(values.expectedValue),
    dealType: values.dealType,
    website: values.website,
    industry: values.industry || null,
    city: values.city,
    tags: values.tags,
    lostReason: lost ? values.lostReason : null,
    lostNote: lost ? values.lostNote : null,
  };
}
