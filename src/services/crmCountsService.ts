import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

const CLOSED_STAGE_LIST = "(won,lost,junk)";

/** Sidebar badge: the user's pending follow-ups that are past due (on live leads). */
export async function fetchMyOverdueFollowUpCount(teamMemberId: string): Promise<number> {
  const { count, error } = await supabase
    .from(DB.LEAD_FOLLOW_UPS.TABLE)
    .select("id, lead:leads!inner(id)", { count: "exact", head: true })
    .eq("owner_id", teamMemberId)
    .eq("status", "pending")
    .lt("due_at", new Date().toISOString())
    .is("lead.deleted_at", null);

  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Dashboard tile: leads created since `since`. `ownerId` null = every lead the user can see. */
export async function fetchNewLeadsCount(since: Date, ownerId: string | null): Promise<number> {
  let query = supabase
    .from(DB.LEADS.TABLE)
    .select("id", { count: "exact", head: true })
    .is("deleted_at", null)
    .gte("created_at", since.toISOString());
  if (ownerId) query = query.eq("owner_id", ownerId);

  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

/** Dashboard tile: open leads whose next follow-up is in the past. */
export async function fetchOverdueLeadsCount(ownerId: string | null): Promise<number> {
  let query = supabase
    .from(DB.LEADS.TABLE)
    .select("id", { count: "exact", head: true })
    .is("deleted_at", null)
    .not("stage", "in", CLOSED_STAGE_LIST)
    .lt("next_follow_up_at", new Date().toISOString());
  if (ownerId) query = query.eq("owner_id", ownerId);

  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count ?? 0;
}
