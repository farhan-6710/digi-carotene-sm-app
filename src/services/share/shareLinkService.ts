import {
  buildSharedPlanPath,
  buildSharedProjectPath,
} from "@/features/share/constants/routes";
import { copyTextToClipboard } from "@/shared/utils/copyTextToClipboard";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Returns the row's share token, creating it once if missing. */
async function ensureShareToken(
  table: string,
  entityId: string,
): Promise<string> {
  const { data: existing, error: readError } = await supabase
    .from(table)
    .select("share_token")
    .eq("id", entityId)
    .maybeSingle();

  if (readError) throw readError;
  if (existing?.share_token) return existing.share_token as string;

  const token = crypto.randomUUID();
  const { error } = await supabase
    .from(table)
    .update({ share_token: token })
    .eq("id", entityId);

  if (error) throw error;
  return token;
}

function buildAbsoluteShareUrl(path: string): string {
  return `${window.location.origin}${path}`;
}

export async function copyProjectShareLink(projectId: string): Promise<void> {
  const token = await ensureShareToken(DB.PROJECTS.TABLE, projectId);
  await copyTextToClipboard(buildAbsoluteShareUrl(buildSharedProjectPath(token)));
}

export async function copyProductionPlanShareLink(planId: string): Promise<void> {
  const token = await ensureShareToken(DB.PRODUCTION_PLANS.TABLE, planId);
  await copyTextToClipboard(buildAbsoluteShareUrl(buildSharedPlanPath(token)));
}
