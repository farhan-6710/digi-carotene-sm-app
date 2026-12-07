import type { StatusKey } from "@/features/posts-management/types/types";

export type ReportDateRange = {
  from: Date | undefined;
  to: Date | undefined;
};

export type ReportPostRow = {
  id: string;
  clientName: string;
  toBePostedDate: string;
  toBePostedTime: string;
  status: StatusKey;
  postedDate: string | null;
  postedTime: string | null;
  clientTotalPosts: number;
  clientPostedCount: number;
};

export type ClientReportSummary = {
  clientName: string;
  totalPosts: number;
  postedCount: number;
  scheduledCount: number;
  inProgressCount: number;
  posts: ReportPostRow[];
};

export type ReportStatTrend = "positive" | "negative";

export type ReportStatCard = {
  label: string;
  value: string;
  delta: string;
  deltaLabel: string;
  trend: ReportStatTrend;
};

