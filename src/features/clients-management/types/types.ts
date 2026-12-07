export type ClientLifecycle = "onboarding" | "active" | "at_risk" | "paused" | "churned";

export type Client = {
  id: string;
  client_name: string;
  email: string | null;
  primary_contact_name: string | null;
  mobile_number: string | null;
  secondary_contact_name: string | null;
  secondary_mobile_number: string | null;
  website_name: string | null;
  is_active: boolean;
  created_at: string;
  account_owner_id: string | null;
  account_owner: { id: string; member_name: string } | null;
  source_lead_id: string | null;
  /** Null when the source lead is not visible to the viewer (RLS) or was deleted. */
  source_lead: { id: string; name: string } | null;
  services: string[];
  retainer_monthly: number | null;
  contract_start: string | null;
  renewal_date: string | null;
  lifecycle: ClientLifecycle;
};

/** Account fields saved from the Add/Edit Client form (E3-S3). */
export type ClientAccountInput = {
  accountOwnerId: string | null;
  services: string[];
  retainerMonthly: number | null;
  contractStart: string | null;
  renewalDate: string | null;
  lifecycle: ClientLifecycle;
};

export type CreateClientInput = {
  clientName: string;
  email?: string | null;
  primaryContactName?: string | null;
  mobileNumber?: string | null;
  secondaryContactName?: string | null;
  secondaryMobileNumber?: string | null;
  websiteName?: string | null;
  /** Omitted = account columns are left unchanged. */
  account?: ClientAccountInput;
};

export type UpdateClientInput = CreateClientInput & {
  isActive?: boolean;
};
