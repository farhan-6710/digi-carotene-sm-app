import type { ClientLifecycle } from "@/features/clients-management/types/types";

export type ClientFormValues = {
  clientName: string;
  email: string;
  primaryContactName: string;
  mobileNumber: string;
  secondaryContactName: string;
  secondaryMobileNumber: string;
  websiteName: string;
  isActive: boolean;
  accountOwnerId: string;
  services: string[];
  retainerMonthly: string;
  contractStart: string;
  renewalDate: string;
  lifecycle: ClientLifecycle;
};

export type ClientFormField = keyof Omit<ClientFormValues, "isActive">;

export type ClientFieldChange = <K extends ClientFormField>(
  field: K,
  value: ClientFormValues[K],
) => void;

export type UseClientDialogOptions = {
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};
