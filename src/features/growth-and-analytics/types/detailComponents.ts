import type { ReactNode } from "react";

import type { DateFiltersTwoProps } from "@/shared/types/formControls";

export type GrowthDetailStatProps = {
  label: string;
  value: string;
  valueClassName?: string;
  className: string;
};

export type GrowthDetailRowProps = {
  label: string;
  value: string;
  valueClassName?: string;
};

export type GrowthDetailPagerProps = {
  entity: string;
  previousHref: string | null;
  nextHref: string | null;
};

export type GrowthDetailNotFoundProps = {
  backButton: ReactNode;
  entity: string;
  message: string;
};

export type GrowthDetailHeaderActionsProps = {
  backButton: ReactNode;
  pager: ReactNode;
  leading?: ReactNode;
  dateFilterProps: DateFiltersTwoProps;
};

export type GrowthAdDetailBackButtonProps = {
  campaignId: string;
  adsetId: string;
  adAccountId: string;
  platform?: "meta_ads" | "google_ads";
};

export type GrowthCampaignDetailBackButtonProps = {
  adAccountId: string;
};

export type ImagePreviewModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string;
  alt?: string;
};
