import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import { toItemColumns, toItemUpdateColumns } from "@/services/production-plans/productionPlanItemMappers";

export async function fetchProductionPlanItems(productionPlanId) {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .eq("production_plan_id", productionPlanId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

/** Plan content that was moved to the postings calendar for this post. */
export async function fetchProductionPlanItemByPostId(postId) {
  if (!postId) return null;

  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .eq("moved_to_post_id", postId)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

export async function fetchProductionPlanItemById(itemId) {
  if (!itemId) return null;

  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .eq("id", itemId)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

export async function createProductionPlanItem(input) {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .insert(toItemColumns(input))
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .single();

  if (error) throw error;
  return data;
}

export async function updateProductionPlanItem(id, input) {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .update(toItemUpdateColumns(input))
    .eq("id", id)
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProductionPlanItem(id) {
  const { error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .delete()
    .eq("id", id);

  if (error) throw error;
}
