import { isId } from "../checkId";
import { cleanEmail, cleanText } from "../cleanText";
import { isDate } from "../dates";
import { isPostTime } from "../indiaTime";
import { isFilled } from "../isFilled";
import { isEmail, toPhoneE164, toPhoneText } from "../leadContact";
import { isLostStage, isOpenStage, LEAD_STAGES, needsDealValue } from "./leadStages";

const DEAL_TYPES = ["retainer", "one_time"];

const isAmount = (value) => Number.isFinite(value) && value >= 0;
const isTextList = (value) => Array.isArray(value) && value.every(isFilled);

// Why this deal can't be saved, or null when it can. `!= null` skips a value that is empty or was not sent
export function findDealProblem({ expected_value_monthly, deal_type }) {
  if (expected_value_monthly != null && !isAmount(expected_value_monthly)) return "Deal value must be a positive number.";
  if (deal_type !== undefined && !DEAL_TYPES.includes(deal_type)) return "Pick a deal type from the list.";
  return null;
}

// Why this next follow-up can't be saved, or null when it can
export function findFollowUpProblem(followUp) {
  if (!isFilled(followUp?.date)) return "Pick the next follow-up date.";
  if (!isDate(followUp.date)) return "Enter a valid follow-up date.";
  if (isFilled(followUp.time) && !isPostTime(followUp.time)) return "Enter a valid follow-up time.";
  return null;
}

// Why this lead can't be saved, or null when it can. The form shows this text in a toast
export function findLeadProblem(body) {
  const { phone, phone_country, email, stage, owner_id, follow_up, service_interest, tags } = body;

  if (!isFilled(body.name)) return "Lead name is required.";
  if (!isFilled(phone) && !isFilled(email)) return "Add a phone number or an email.";
  if (isFilled(phone) && !toPhoneE164(phone, phone_country)) return "Enter a valid phone number.";
  if (isFilled(email) && !isEmail(email)) return "Enter a valid email address.";
  if (!isFilled(body.source)) return "Source is required.";
  if (!LEAD_STAGES.includes(stage)) return "Pick a stage from the list.";

  // An edit sends the owner only when it changed
  if (owner_id !== undefined && !isId(owner_id)) return "Owner is required.";
  if (isOpenStage(stage)) {
    const problem = findFollowUpProblem(follow_up);
    if (problem) return problem;
  }
  if (isLostStage(stage) && !isFilled(body.lost_reason)) return "Lost reason is required.";

  const dealProblem = findDealProblem(body);
  if (dealProblem) return dealProblem;
  if (needsDealValue(stage) && body.expected_value_monthly == null) {
    return "Deal value is required from Proposal Sent onward.";
  }
  if (service_interest !== undefined && !isTextList(service_interest)) return "Pick services from the list.";
  if (tags !== undefined && !isTextList(tags)) return "Every tag needs some text.";
  return null;
}

// The columns to save. A value that was not sent is undefined, and the database keeps what it has
export function toLeadColumns(body) {
  const hasPhone = isFilled(body.phone);
  const isLost = isLostStage(body.stage);
  return {
    name: body.name.trim(),
    company: cleanText(body.company),
    email: cleanEmail(body.email),
    phone: hasPhone ? toPhoneText(body.phone, body.phone_country) : null,
    phone_e164: hasPhone ? toPhoneE164(body.phone, body.phone_country) : null,
    source: body.source.trim(),
    campaign: cleanText(body.campaign),
    stage: body.stage,
    owner_id: body.owner_id,
    service_interest: body.service_interest,
    expected_value_monthly: body.expected_value_monthly,
    deal_type: body.deal_type,
    website: cleanText(body.website),
    industry: cleanText(body.industry),
    city: cleanText(body.city),
    tags: body.tags,
    lost_reason: isLost ? body.lost_reason.trim() : null,
    lost_note: isLost ? cleanText(body.lost_note) : null,
  };
}
