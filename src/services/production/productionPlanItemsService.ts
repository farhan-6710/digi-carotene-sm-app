import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";
import type {
  ProductionPlanContent,
  CreateProductionPlanContentInput,
  UpdateProductionPlanContentInput,
} from "@/features/production-planner/types/types";
import { toItemColumns, toItemUpdateColumns } from "@/services/production/productionPlanItemMappers";

export async function fetchProductionPlanItems(
  productionPlanId: string,
): Promise<ProductionPlanContent[]> {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .eq("production_plan_id", productionPlanId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as ProductionPlanContent[];
}

/** Plan content that was moved to the postings calendar for this post. */
export async function fetchProductionPlanItemByPostId(
  postId: string,
): Promise<ProductionPlanContent | null> {
  if (!postId) return null;

  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .eq("moved_to_post_id", postId)
    .maybeSingle();

  if (error) throw error;
  return (data as ProductionPlanContent | null) ?? null;
}

export async function fetchProductionPlanItemById(
  itemId: string,
): Promise<ProductionPlanContent | null> {
  if (!itemId) return null;

  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .eq("id", itemId)
    .maybeSingle();

  if (error) throw error;
  return (data as ProductionPlanContent | null) ?? null;
}

export async function createProductionPlanItem(
  input: CreateProductionPlanContentInput,
): Promise<ProductionPlanContent> {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .insert(toItemColumns(input))
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .single();

  if (error) throw error;
  return data as ProductionPlanContent;
}

export async function updateProductionPlanItem(
  id: string,
  input: UpdateProductionPlanContentInput,
): Promise<ProductionPlanContent> {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .update(toItemUpdateColumns(input))
    .eq("id", id)
    .select(DB.PRODUCTION_PLAN_ITEMS.SELECT)
    .single();

  if (error) throw error;
  return data as ProductionPlanContent;
}

export async function deleteProductionPlanItem(id: string): Promise<void> {
  const { error } = await supabase
    .from(DB.PRODUCTION_PLAN_ITEMS.TABLE)
    .delete()
    .eq("id", id);

  if (error) throw error;
}
