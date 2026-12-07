import type { ClientAccountInput, CreateClientInput } from "@/features/clients-management/types/types";

/** Friendly message for a unique portal email; otherwise the DB message. */
export function clientSaveError(error: { code?: string; message?: string }): Error {
  if (error.code === "23505") {
    return new Error("A client with this portal email already exists.");
  }
  return new Error(error.message ?? "Failed to save client.");
}

/** Form input → snake_case client columns; account columns only when the form sends them. */
export function toClientColumns(input: CreateClientInput) {
  return {
    client_name: input.clientName,
    email: input.email?.trim().toLowerCase() || null,
    primary_contact_name: input.primaryContactName?.trim() || null,
    mobile_number: input.mobileNumber || null,
    secondary_contact_name: input.secondaryContactName?.trim() || null,
    secondary_mobile_number: input.secondaryMobileNumber?.trim() || null,
    website_name: input.websiteName || null,
    ...(input.account ? toAccountColumns(input.account) : {}),
  };
}

function toAccountColumns(account: ClientAccountInput) {
  return {
    account_owner_id: account.accountOwnerId,
    services: account.services,
    retainer_monthly: account.retainerMonthly,
    contract_start: account.contractStart,
    renewal_date: account.renewalDate,
    lifecycle: account.lifecycle,
  };
}
