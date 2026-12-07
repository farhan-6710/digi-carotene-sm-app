import type {
  AdAccountForm,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";
import type { AdAccountKind, GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export const platformOptions: { value: GrowthPlatform; label: string }[] = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
];

export const adsPlatformOptions: {
  value: AdAccountKind;
  label: string;
}[] = [
  { value: "meta_ads", label: "Meta" },
  { value: "google_ads", label: "Google" },
];

export const currencyOptions = [
  { value: "INR", label: "INR — Indian Rupee" },
];

export const emptyOrganicForm: OrganicAccountForm = {
  platform: "instagram",
  accountName: "",
  accountId: "",
  accessToken: "",
  clientId: "",
  clientName: "",
};

export const emptyAdForm: AdAccountForm = {
  platform: "meta_ads",
  clientId: "",
  clientName: "",
  accountName: "",
  adAccountId: "",
  accessToken: "",
  currencyCode: "INR",
  managerId: "",
  developerToken: "",
  oauthClientId: "",
  oauthClientSecret: "",
  oauthRefreshToken: "",
};

export const ACCOUNT_SYNC_CANCELLED_MESSAGE =
  "Sync cancelled. The account may still be saved — use Refetch to finish later.";
