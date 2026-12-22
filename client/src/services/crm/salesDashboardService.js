import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

const PAGE_SIZE = 1000;

/** Runs `page(from, to)` until a short page comes back (Supabase caps rows at 1,000). */
async function fetchAllRows(page) {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await page(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
}

/** Every live lead the user can see (RLS limits Sales Executives to their own). */
function fetchSalesLeads() {
  return fetchAllRows((from, to) =>
    supabase
      .from(DB.LEADS.TABLE)
      .select(DB.SALES_DASHBOARD.LEAD_SELECT)
      .is("deleted_at", null)
      .order("id")
      .range(from, to),
  );
}

/** Stage changes since `since` (all when null). Leads created in a period only move after it starts. */
function fetchSalesStageHistory(since) {
  return fetchAllRows((from, to) => {
    let query = supabase
      .from(DB.LEAD_STAGE_HISTORY.TABLE)
      .select(DB.SALES_DASHBOARD.HISTORY_SELECT);
    if (since) query = query.gte("changed_at", since.toISOString());
    return query.order("id").range(from, to);
  });
}

const ACTIVITY_TABLES = {
  call: DB.LEAD_CALLS.TABLE,
  meeting: DB.LEAD_MEETINGS.TABLE,
  follow_up: DB.LEAD_FOLLOW_UPS.TABLE,
};

/** Calls / meetings / follow-ups closed in the period (`completed_at` is set by DB triggers). */
async function fetchCompletedActivities(kind, period) {
  const rows = await fetchAllRows((from, to) => {
    let query = supabase
      .from(ACTIVITY_TABLES[kind])
      .select(DB.SALES_DASHBOARD.ACTIVITY_SELECT)
      .not("completed_at", "is", null);
    if (period) {
      query = query
        .gte("completed_at", period.from.toISOString())
        .lte("completed_at", period.to.toISOString());
    }
    return query.order("id").range(from, to);
  });
  return rows.map((row) => ({ kind, lead_id: row.lead_id, owner_id: row.owner_id, at: row.completed_at }));
}

async function fetchLeadNotesInPeriod(period) {
  const rows = await fetchAllRows((from, to) => {
    let query = supabase.from(DB.LEAD_NOTES.TABLE).select(DB.SALES_DASHBOARD.NOTE_SELECT);
    if (period) {
      query = query
        .gte("created_at", period.from.toISOString())
        .lte("created_at", period.to.toISOString());
    }
    return query.order("id").range(from, to);
  });
  return rows.map((row) => ({ kind: "note", lead_id: row.lead_id, owner_id: row.author_id, at: row.created_at }));
}

/** Everything the Sales tab needs for one period. Metric math lives in salesMetrics.js. */
export async function fetchSalesDashboardData(period) {
  const [leads, history, calls, meetings, followUps, notes] = await Promise.all([
    fetchSalesLeads(),
    fetchSalesStageHistory(period?.from ?? null),
    fetchCompletedActivities("call", period),
    fetchCompletedActivities("meeting", period),
    fetchCompletedActivities("follow_up", period),
    fetchLeadNotesInPeriod(period),
  ]);
  return { leads, history, activities: [...calls, ...meetings, ...followUps, ...notes] };
}
