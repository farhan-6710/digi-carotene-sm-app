export const ORGANIC_PLATFORM_CONFIG = {
  instagram: {
    id: "instagram",
    label: "Instagram",
    status: "live",
  },
  facebook: {
    id: "facebook",
    label: "Facebook",
    status: "live",
  },
};

export const AD_ACCOUNT_KIND_CONFIG = {
  meta_ads: {
    id: "meta_ads",
    label: "Meta",
    status: "live",
    analyticsStatus: "live",
  },
  google_ads: {
    id: "google_ads",
    label: "Google",
    status: "live",
    analyticsStatus: "live",
  },
};

/** Text color for platform badges in account comboboxes. */
export const ORGANIC_PLATFORM_BADGE_CLASS = {
  instagram: "text-[#E1306C]",
  facebook: "text-[#1877F2]",
};

export const AD_PLATFORM_BADGE_CLASS = {
  meta_ads: "text-[#1877F2]",
  google_ads: "text-[#34A853]",
};

export const ORGANIC_PLATFORM_LIST_ORDER = [
  "instagram",
  "facebook",
];

export const AD_PLATFORM_LIST_ORDER = [
  "meta_ads",
  "google_ads",
];
