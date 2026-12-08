import type { SalesDashboardData } from "@/features/crm/types/sales";

export type ActivityGrain = "day" | "week" | "month";

export type ActivityBucket = {
  label: string;
  newLeads: number;
  calls: number;
  meetings: number;
  proposals: number;
  won: number;
  lost: number;
};

export type ActivityTrendInput = Pick<SalesDashboardData, "leads" | "history" | "activities">;
