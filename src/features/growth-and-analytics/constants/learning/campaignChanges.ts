import type {
  CampaignChangeCategory,
  CampaignChangeImpact,
  CampaignChangeVerification,
} from "@/features/growth-and-analytics/types/campaignChanges";

export const CHANGE_CATEGORY_LABEL: Record<CampaignChangeCategory, string> = {
  budget: "Budget",
  bidding: "Bidding",
  audience: "Audience",
  keywords: "Keywords",
  creative: "Creative",
  placement: "Placement",
  landing_page: "Landing page",
  tracking: "Tracking",
  status: "Status",
  other: "Other",
};

export const CHANGE_VERIFICATION_LABEL: Record<
  CampaignChangeVerification,
  string
> = {
  needs_reason: "Needs reason",
  verified: "Verified",
  mismatch: "Mismatch",
  not_applied: "Not applied",
  pending: "Pending",
};

export const CHANGE_IMPACT_LABEL: Record<CampaignChangeImpact, string> = {
  measuring: "Measuring",
  improved: "Improved",
  worsened: "Worsened",
  no_clear_effect: "No clear effect",
  inconclusive: "Inconclusive",
  pending: "Pending",
};

export const CHANGE_RANGE_OPTIONS = [
  { value: "60", label: "Last 60 days" },
  { value: "30", label: "Last 30 days" },
  { value: "14", label: "Last 14 days" },
  { value: "7", label: "Last 7 days" },
] as const;

export const CHANGE_TEXTAREA_CLASS =
  "min-h-24 w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export const CHANGE_CATEGORIES = Object.keys(CHANGE_CATEGORY_LABEL) as CampaignChangeCategory[];

export const CHANGE_VERIFICATION_STATUSES = Object.keys(
  CHANGE_VERIFICATION_LABEL,
) as CampaignChangeVerification[];

export const CAMPAIGN_CHANGES_GRID_CLASS =
  "grid-cols-[1.1fr_1.4fr_0.7fr_1.3fr_0.8fr_0.9fr]";
