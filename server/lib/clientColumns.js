import { isId } from "./checkId";
import { cleanEmail, cleanText } from "./cleanText";
import { isFilled } from "./isFilled";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const LIFECYCLES = ["onboarding", "active", "at_risk", "paused", "churned"];

const isAmount = (value) => Number.isFinite(value) && value >= 0;
const isDate = (value) => DATE_PATTERN.test(value);
const isTextList = (value) => Array.isArray(value) && value.every(isFilled);

// Why this client can't be saved, or null when it can. The form shows this text in a toast.
// `!= null` skips a value that is empty or was not sent
export function findClientProblem(body) {
  const { email, account_owner_id, services, retainer_monthly, contract_start, renewal_date, lifecycle, is_active } =
    body;

  if (!isFilled(body.client_name)) return "Client name is required.";
  if (isFilled(email) && !EMAIL_PATTERN.test(cleanEmail(email))) return "Enter a valid portal user email.";
  if (account_owner_id != null && !isId(account_owner_id)) return "Pick an account owner from the list.";
  if (services !== undefined && !isTextList(services)) return "Pick services from the list.";
  if (retainer_monthly != null && !isAmount(retainer_monthly)) return "Monthly retainer must be a positive amount.";
  if (contract_start != null && !isDate(contract_start)) return "Enter a valid contract start.";
  if (renewal_date != null && !isDate(renewal_date)) return "Enter a valid renewal date.";
  if (contract_start && renewal_date && renewal_date < contract_start) {
    return "Renewal date can't be before the contract start.";
  }
  if (lifecycle !== undefined && !LIFECYCLES.includes(lifecycle)) return "Pick a lifecycle from the list.";
  if (is_active !== undefined && typeof is_active !== "boolean") return "Pick active or inactive.";
  return null;
}

// The columns to save
export function toClientColumns(body) {
  return {
    client_name: body.client_name.trim(),
    email: cleanEmail(body.email),
    primary_contact_name: cleanText(body.primary_contact_name),
    mobile_number: cleanText(body.mobile_number),
    secondary_contact_name: cleanText(body.secondary_contact_name),
    secondary_mobile_number: cleanText(body.secondary_mobile_number),
    website_name: cleanText(body.website_name),

    // When the form does not send one of these it is undefined, and the database keeps what it has
    account_owner_id: body.account_owner_id,
    services: body.services,
    retainer_monthly: body.retainer_monthly,
    contract_start: body.contract_start,
    renewal_date: body.renewal_date,
    lifecycle: body.lifecycle,
    is_active: body.is_active,
  };
}
