import { DEFAULT_CLIENT_LIFECYCLE } from "@/features/clients-management/constants/clientAccount";
import type { Client, ClientAccountInput, CreateClientInput } from "@/features/clients-management/types/types";
import type { ClientFormValues } from "@/features/clients-management/types/clientForm";

export const emptyClientFormValues = (): ClientFormValues => ({
  clientName: "",
  email: "",
  primaryContactName: "",
  mobileNumber: "",
  secondaryContactName: "",
  secondaryMobileNumber: "",
  websiteName: "",
  isActive: true,
  accountOwnerId: "",
  services: [],
  retainerMonthly: "",
  contractStart: "",
  renewalDate: "",
  lifecycle: DEFAULT_CLIENT_LIFECYCLE,
});

export function clientToFormValues(client: Client): ClientFormValues {
  return {
    clientName: client.client_name,
    email: client.email ?? "",
    primaryContactName: client.primary_contact_name ?? "",
    mobileNumber: client.mobile_number ?? "",
    secondaryContactName: client.secondary_contact_name ?? "",
    secondaryMobileNumber: client.secondary_mobile_number ?? "",
    websiteName: client.website_name ?? "",
    isActive: client.is_active ?? true,
    accountOwnerId: client.account_owner_id ?? "",
    services: client.services ?? [],
    retainerMonthly: client.retainer_monthly === null ? "" : String(client.retainer_monthly),
    contractStart: client.contract_start ?? "",
    renewalDate: client.renewal_date ?? "",
    lifecycle: client.lifecycle ?? DEFAULT_CLIENT_LIFECYCLE,
  };
}

export function validateClientForm(values: ClientFormValues): string | null {
  if (!values.clientName.trim()) {
    return "Client name is required.";
  }

  const email = values.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Enter a valid portal user email.";
  }

  const retainer = values.retainerMonthly.trim();
  if (retainer && !(Number(retainer) >= 0)) {
    return "Monthly retainer must be a positive amount.";
  }

  if (values.contractStart && values.renewalDate && values.renewalDate < values.contractStart) {
    return "Renewal date can't be before the contract start.";
  }

  return null;
}

export function normalizeClientEmail(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  return trimmed.length > 0 ? trimmed : null;
}

export function toClientAccountInput(values: ClientFormValues): ClientAccountInput {
  const retainer = values.retainerMonthly.trim();
  return {
    accountOwnerId: values.accountOwnerId || null,
    services: values.services,
    retainerMonthly: retainer ? Number(retainer) : null,
    contractStart: values.contractStart || null,
    renewalDate: values.renewalDate || null,
    lifecycle: values.lifecycle,
  };
}

/** Trimmed create payload from the dialog form (blank optional fields → null). */
export function toClientInput(values: ClientFormValues): CreateClientInput {
  return {
    clientName: values.clientName.trim(),
    email: normalizeClientEmail(values.email),
    primaryContactName: values.primaryContactName.trim() || null,
    mobileNumber: values.mobileNumber.trim() || null,
    secondaryContactName: values.secondaryContactName.trim() || null,
    secondaryMobileNumber: values.secondaryMobileNumber.trim() || null,
    websiteName: values.websiteName.trim() || null,
    account: toClientAccountInput(values),
  };
}
