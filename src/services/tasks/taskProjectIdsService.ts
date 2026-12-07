import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

export type TaskProjectIdSets = { sm: string[]; dev: string[]; other: string[] };

/** SM, dev and other project ids where `column` equals `value` (client or manager). */
export async function fetchProjectIdsWhere(
  column: "client_id" | "manager_id",
  value: string,
): Promise<TaskProjectIdSets> {
  const [smResult, devResult, otherResult] = await Promise.all([
    supabase.from(DB.PROJECTS.TABLE).select("id").eq(column, value),
    supabase.from(DB.DEV_PROJECTS.TABLE).select("id").eq(column, value),
    supabase.from(DB.OTHER_PROJECTS.TABLE).select("id").eq(column, value),
  ]);

  if (smResult.error) throw smResult.error;
  if (devResult.error) throw devResult.error;
  if (otherResult.error) throw otherResult.error;

  return {
    sm: (smResult.data ?? []).map((row) => row.id),
    dev: (devResult.data ?? []).map((row) => row.id),
    other: (otherResult.data ?? []).map((row) => row.id),
  };
}
