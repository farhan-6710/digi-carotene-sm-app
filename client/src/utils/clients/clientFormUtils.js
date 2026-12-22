import { DEFAULT_CLIENT_LIFECYCLE } from "@/constants/clients/clientAccount";

/** The form starts from the saved client, or empty for a new one (client: null). */
export function toClientForm(client) {
  return {
    clientName: client?.client_name ?? "",
    email: client?.email ?? "",
    primaryContactName: client?.primary_contact_name ?? "",
    mobileNumber: client?.mobile_number ?? "",
    secondaryContactName: client?.secondary_contact_name ?? "",
    secondaryMobileNumber: client?.secondary_mobile_number ?? "",
    websiteName: client?.website_name ?? "",
    isActive: client?.is_active ?? true,
    accountOwnerId: client?.account_owner_id ?? "",
    services: client?.services ?? [],
    retainerMonthly: String(client?.retainer_monthly ?? ""),
    contractStart: client?.contract_start ?? "",
    renewalDate: client?.renewal_date ?? "",
    lifecycle: client?.lifecycle ?? DEFAULT_CLIENT_LIFECYCLE,
  };
}

/** What the server saves. It trims the text and checks every value. */
export function toClientData(form) {
  const retainer = form.retainerMonthly.trim();
  return {
    client_name: form.clientName,
    email: form.email,
    primary_contact_name: form.primaryContactName,
    mobile_number: form.mobileNumber,
    secondary_contact_name: form.secondaryContactName,
    secondary_mobile_number: form.secondaryMobileNumber,
    website_name: form.websiteName,
    is_active: form.isActive,
    account_owner_id: form.accountOwnerId || null,
    services: form.services,
    retainer_monthly: retainer ? Number(retainer) : null,
    contract_start: form.contractStart || null,
    renewal_date: form.renewalDate || null,
    lifecycle: form.lifecycle,
  };
}
