import type { LearningLevel } from "@/features/growth-and-analytics/types/benchmarks";
import { DB } from "@/services/db";

/** Campaign and ad set learning keep the same columns in parallel tables; only these differ. */
export const LEARNING_TABLES = {
  campaign: { benchmarks: DB.CAMPAIGN_BENCHMARKS, kpiConfig: DB.CAMPAIGN_KPI_CONFIG, idColumn: "campaign_id" },
  adset: { benchmarks: DB.ADSET_BENCHMARKS, kpiConfig: DB.ADSET_KPI_CONFIG, idColumn: "adset_id" },
} as const satisfies Record<LearningLevel, unknown>;
