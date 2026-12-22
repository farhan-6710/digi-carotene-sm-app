import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { applyMetricDateRange } from "@/services/growth/applyMetricDateRange";

function mapRow(row) {
  return {
    date: row.date,
    gained: row.followers_gained,
  };
}

export async function fetchDailyFollowersForProfile(profileId, range = {}) {
  const base = supabase
    .from(DB.GROWTH_ORGANIC_DAILY_FOLLOWERS.TABLE)
    .select(DB.GROWTH_ORGANIC_DAILY_FOLLOWERS.SELECT)
    .eq("account_id", profileId)
    .order("date", { ascending: true });

  const { data, error } = await applyMetricDateRange(base, range, "date");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRow);
}

export function sumFollowersGained(rows) {
  return rows.reduce((sum, row) => sum + row.gained, 0);
}

export async function replaceDailyFollowersForProfile(profileId, rows, fromDate, toDate) {
  const { error: deleteError } = await supabase
    .from(DB.GROWTH_ORGANIC_DAILY_FOLLOWERS.TABLE)
    .delete()
    .eq("account_id", profileId)
    .gte("date", fromDate)
    .lte("date", toDate);

  if (deleteError) throw new Error(deleteError.message);
  if (rows.length === 0) return;

  const { error: insertError } = await supabase
    .from(DB.GROWTH_ORGANIC_DAILY_FOLLOWERS.TABLE)
    .insert(
      rows.map((row) => ({
        account_id: profileId,
        date: row.date,
        followers_gained: row.gained,
      })),
    );

  if (insertError) throw new Error(insertError.message);
}
