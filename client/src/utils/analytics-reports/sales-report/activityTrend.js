import { istDateString, weekdayOfDate } from "@/utils/leads/istDate";
import { scopeLeads } from "@/utils/analytics-reports/sales-report/salesPeriod";
import { addDays } from "@/utils/shared/isoDay";

// First day ("yyyy-MM-dd", IST) of the day / Monday week / month that is `back` periods ago
export function bucketStart(grain, back, now) {
  const today = istDateString(now);
  if (grain === "day") return addDays(today, -back);
  if (grain === "week") return addDays(today, -((weekdayOfDate(today) + 6) % 7) - 7 * back);
  const [year, month] = today.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - back, 1)).toISOString().slice(0, 10);
}

// What happened in each of the last `count` periods, newest first
export function activityTrend(data, grain, count, now = new Date()) {
  const starts = Array.from({ length: count }, (_, back) => bucketStart(grain, back, now));

  return starts.map((start, index) => {
    const end = index === 0 ? null : starts[index - 1];
    const inside = (iso) => {
      const day = istDateString(new Date(iso));
      return day >= start && (end === null || day < end);
    };
    const rowsTo = (stage) => data.history.filter((row) => row.to_stage === stage && inside(row.changed_at));
    // Won and lost leads count only while they still are, as in the numbers at the top
    const stillIn = (stage) => {
      const ids = new Set(data.leads.filter((lead) => lead.stage === stage).map((lead) => lead.id));
      return new Set(rowsTo(stage).map((row) => row.lead_id).filter((id) => ids.has(id))).size;
    };
    const done = (kind) =>
      data.activities.filter((row) => row.kind === kind && inside(row.at)).length;

    return {
      label: start,
      newLeads: data.leads.filter((lead) => inside(lead.created_at)).length,
      calls: done("call"),
      meetings: done("meeting"),
      proposals: rowsTo("proposal_sent").length,
      won: stillIn("won"),
      lost: stillIn("lost"),
    };
  });
}

// The trend of only the leads that match the owner and source filters
export function scopedActivityTrend(data, filters, grain, count, now = new Date()) {
  const leads = scopeLeads(data.leads, filters);
  const leadIds = new Set(leads.map((lead) => lead.id));
  const isInScope = (row) => leadIds.has(row.lead_id);

  return activityTrend(
    { leads, history: data.history.filter(isInScope), activities: data.activities.filter(isInScope) },
    grain,
    count,
    now,
  );
}
