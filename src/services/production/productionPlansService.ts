import type { ProductionPlanRow } from "@/features/production-planner/types/rows";
import type {
  CreateProductionPlanInput,
  ProductionPlan,
  UpdateProductionPlanInput,
} from "@/features/production-planner/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { DB } from "@/services/db";
import { ensureAdminsOnProductionPlan } from "@/services/production/productionPlanAdminsService";
import {
  mapProductionPlanRow,
  toProductionPlanColumns,
  toProductionPlanUpdateColumns,
} from "@/services/production/productionPlanMappers";
import { resolveScopedProductionPlanIds } from "@/services/production/productionPlanScopeService";
import { supabase } from "@/services/supabaseClient";

const selectPlans = () => supabase.from(DB.PRODUCTION_PLANS.TABLE).select(DB.PRODUCTION_PLANS.SELECT);
const toPlan = (row: unknown) => mapProductionPlanRow(row as ProductionPlanRow);
const LATEST_SHOOT_FIRST = { ascending: false } as const;

export async function fetchProductionPlans(): Promise<ProductionPlan[]> {
  const { data, error } = await selectPlans().order("shoot_date", LATEST_SHOOT_FIRST);
  if (error) throw error;
  return (data ?? []).map(toPlan);
}

export async function fetchProductionPlansByClientId(clientId: string): Promise<ProductionPlan[]> {
  const { data, error } = await selectPlans().eq("client_id", clientId).order("shoot_date", LATEST_SHOOT_FIRST);
  if (error) throw error;
  return (data ?? []).map(toPlan);
}

export async function fetchProductionPlanById(id: string): Promise<ProductionPlan | null> {
  const { data, error } = await selectPlans().eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toPlan(data) : null;
}

export async function fetchProductionPlansScoped(
  teamRole: TeamMemberRole | null,
  teamMemberId: string | null,
): Promise<ProductionPlan[]> {
  const scopedIds = await resolveScopedProductionPlanIds(teamRole, teamMemberId);
  if (scopedIds === null) return fetchProductionPlans();
  if (scopedIds.length === 0) return [];
  const { data, error } = await selectPlans().in("id", scopedIds).order("shoot_date", LATEST_SHOOT_FIRST);
  if (error) throw error;
  return (data ?? []).map(toPlan);
}

/** Admins are always kept on the plan team after a save. */
async function withAdmins(row: unknown): Promise<ProductionPlan> {
  const plan = toPlan(row);
  await ensureAdminsOnProductionPlan(plan.id, plan.manager_id, plan.shoot_incharge_id);
  return plan;
}

export async function createProductionPlan(input: CreateProductionPlanInput): Promise<ProductionPlan> {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLANS.TABLE)
    .insert(toProductionPlanColumns(input))
    .select(DB.PRODUCTION_PLANS.SELECT)
    .single();
  if (error) throw error;
  return withAdmins(data);
}

export async function updateProductionPlan(id: string, input: UpdateProductionPlanInput): Promise<ProductionPlan> {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLANS.TABLE)
    .update(toProductionPlanUpdateColumns(input))
    .eq("id", id)
    .select(DB.PRODUCTION_PLANS.SELECT)
    .single();
  if (error) throw error;
  return withAdmins(data);
}

export async function deleteProductionPlan(id: string): Promise<void> {
  const { error } = await supabase.from(DB.PRODUCTION_PLANS.TABLE).delete().eq("id", id);
  if (error) throw error;
}

export async function deleteProductionPlansByIds(ids: string[]): Promise<void> {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;
  const { error } = await supabase.from(DB.PRODUCTION_PLANS.TABLE).delete().in("id", unique);
  if (error) throw error;
}
