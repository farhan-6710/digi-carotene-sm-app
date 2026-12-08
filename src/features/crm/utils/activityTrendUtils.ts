import type { ActivityBucket, ActivityGrain, ActivityTrendInput } from "@/features/crm/types/overviewTypes";
import type { LeadStage } from "@/features/crm/types/types";
import { addDaysToDate, istDateString, weekdayOfDate } from "@/features/crm/utils/istDateUtils";

/** First day ("yyyy-MM-dd", IST) of the day / Monday week / month that is `back` periods ago. */
export function bucketStart(grain: ActivityGrain, back: number, now: Date): string {
  const today = istDateString(now);
  if (grain === "day") return addDaysToDate(today, -back);
  if (grain === "week") return addDaysToDate(today, -((weekdayOfDate(today) + 6) % 7) - 7 * back);
  const [year, month] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - back, 1)).toISOString().slice(0, 10);
}

/** What happened in each of the last `count` periods, newest first. */
export function activityTrend(
  data: ActivityTrendInput,
  grain: ActivityGrain,
  count: number,
  now: Date = new Date(),
): ActivityBucket[] {
  const starts = Array.from({ length: count }, (_, back) => bucketStart(grain, back, now));

  return starts.map((start, index) => {
    const end = index === 0 ? null : starts[index - 1];
    const inside = (iso: string) => {
      const day = istDateString(new Date(iso));
      return day >= start && (end === null || day < end);
    };
    const moved = (stage: LeadStage) =>
      data.history.filter((row) => row.to_stage === stage && inside(row.changed_at)).length;
    const done = (kind: "call" | "meeting") =>
      data.activities.filter((row) => row.kind === kind && inside(row.at)).length;

    return {
      label: start,
      newLeads: data.leads.filter((lead) => inside(lead.created_at)).length,
      calls: done("call"),
      meetings: done("meeting"),
      proposals: moved("proposal_sent"),
      won: moved("won"),
      lost: moved("lost"),
    };
  });
}
