import { FacebookIcon, GoogleIcon, InstagramIcon } from "@/constants/shared/socialIcons";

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

// Icon per ad platform in the switch of the form
export const AD_PLATFORM_ICON = {
  meta_ads: FacebookIcon,
  google_ads: GoogleIcon,
};

export const ACCOUNT_ICON = { ...ORGANIC_PLATFORM_ICON, ...AD_PLATFORM_ICON };

export const ACCOUNT_KIND_LABEL = {
  instagram: "Instagram",
  facebook: "Facebook Page",
  meta_ads: "Meta ads",
  google_ads: "Google ads",
};

// The list says that numbers are old after this many days
export const OLD_NUMBERS_DAYS = 7;

export const ACCOUNTS_GRID_CLASS =
  "grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.8fr)_4rem]";

export const ACCOUNTS_COLUMNS = [
  { label: "Account" },
  { label: "Client" },
  { label: "Status" },
  { label: "Actions", align: "right" },
];

// What is wrong with an account and what to do about it. Old numbers say how old they are in place of a hint
export const ACCOUNT_PROBLEMS = {
  "no-numbers": { label: "No numbers yet", hint: "Load the numbers to see the results of this account.", button: "Load numbers" },
  "no-client": { label: "No client", hint: "The client can't see these numbers.", button: "Choose client" },
  "old-numbers": { label: "Old numbers", button: "Update numbers" },
};
