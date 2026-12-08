import { FacebookIcon, GoogleIcon } from "@/shared/constants/socialIcons";
import type { AdAccountKind } from "@/features/growth-and-analytics/types/types";
import type {
  AdAccountForm,
  OrganicAccountForm,
} from "@/features/growth-and-analytics/types/accounts";
import type { GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export const platformOptions: { value: GrowthPlatform; label: string }[] = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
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

/** Icon per ad platform in the connect dialog's switch. */
export const AD_PLATFORM_ICON: Record<AdAccountKind, typeof FacebookIcon> = {
  meta_ads: FacebookIcon,
  google_ads: GoogleIcon,
};
