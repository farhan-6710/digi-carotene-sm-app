import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

// Refetch replaces the follower days of one period, still straight in Supabase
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
