import type { GrowthPlatform } from "@/features/growth-and-analytics/types/types";

export type ReportType =
  | "instagram"
  | "facebook"
  | "campaigns"
  | "content_performance";

export type ReportRow = {
  id: string;
  title: string;
  type: ReportType;
  platform: GrowthPlatform | "campaigns";
  periodStart: string;
  periodEnd: string;
  createdAt: string;
};

export type CreateGrowthReportInput = {
  title: string;
  type: ReportType;
  platform: ReportRow["platform"];
  periodStart: string;
  periodEnd: string;
};
