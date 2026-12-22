import { DEFAULT_LEAD_STAGE } from "@/constants/crm/leadStages";
import { isoToIstDateTime } from "@/utils/crm/istDateUtils";
import { defaultFollowUp } from "@/utils/crm/leadFollowUpPickUtils";
import { DEFAULT_PHONE_COUNTRY } from "@/utils/crm/leadPhoneUtils";
import { splitPhone } from "@/utils/crm/phoneCountryUtils";

// The form for a new lead
export function emptyLeadFormValues(ownerId, followUpOffsetDays) {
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

// The form starts from the saved lead
export function leadToFormValues(lead) {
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

// What the server saves. It trims the text and checks every value. lead: null adds a new one
export function toLeadData(form, lead) {
  const amount = form.expectedValue.trim();
  // A sales executive may not send an owner, so an owner that did not change stays out
  const isSameOwner = form.ownerId !== "" && form.ownerId === lead?.owner_id;
  return {
    name: form.name,
    company: form.company,
    phone: form.phone,
    phone_country: form.phoneCountry,
    email: form.email,
    website: form.website,
    source: form.source,
    campaign: form.campaign,
    stage: form.stage,
    owner_id: isSameOwner ? undefined : form.ownerId || null,
    service_interest: form.serviceInterest,
    expected_value_monthly: amount ? Number(amount) : null,
    deal_type: form.dealType,
    industry: form.industry,
    city: form.city,
    tags: form.tags,
    lost_reason: form.lostReason,
    lost_note: form.lostNote,
    // The form asks for these two notes only when adding
    follow_up: form.followUp && { ...form.followUp, note: lead ? undefined : form.followUpNote },
    first_note: lead ? undefined : form.firstNote,
  };
}
