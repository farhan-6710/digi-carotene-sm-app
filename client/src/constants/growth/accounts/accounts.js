import { FacebookIcon, GoogleIcon, InstagramIcon } from "@/constants/shared/socialIcons";

export const platformOptions = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
];

export const currencyOptions = [
  { value: "INR", label: "INR — Indian Rupee" },
];

// The forms use the column names of the database, so a form can be sent as it is
export const emptyOrganicForm = {
  platform: "instagram",
  account_name: "",
  account_id: "",
  client_id: "",
};

export const emptyAdForm = {
  platform: "meta_ads",
  client_id: "",
  client_name: "",
  account_name: "",
  ad_account_id: "",
  currency_code: "INR",
  manager_id: "",
};

export const ACCOUNT_SYNC_CANCELLED_MESSAGE =
  "Cancelled. If the account is in the list already, load its numbers from there.";

export const FOLLOWER_DAYS_NOTE = "Instagram gives new followers for the last 30 days only.";

export const ORGANIC_PLATFORM_ICON = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
};

// Icon per ad platform in the connect dialog's switch
export const AD_PLATFORM_ICON = {
  meta_ads: FacebookIcon,
  google_ads: GoogleIcon,
};

export const AD_ACCOUNTS_GRID_CLASS = "grid-cols-[1.4fr_1fr_1.1fr_0.8fr_0.5fr]";

export const ORGANIC_ACCOUNTS_GRID_CLASS = "grid-cols-[1.4fr_1fr_1fr_0.8fr_0.5fr]";
