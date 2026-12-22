import { DB } from "@/services/db";
import { ensureAdminsOnProductionPlan } from "@/services/production-plans/productionPlanAdminsService";
import {
  mapProductionPlanRow,
  toProductionPlanColumns,
  toProductionPlanUpdateColumns,
} from "@/services/production-plans/productionPlanMappers";
import { resolveScopedProductionPlanIds } from "@/services/production-plans/productionPlanScopeService";
import { supabase } from "@/services/supabaseClient";

const selectPlans = () => supabase.from(DB.PRODUCTION_PLANS.TABLE).select(DB.PRODUCTION_PLANS.SELECT);
const toPlan = (row) => mapProductionPlanRow(row);
const LATEST_SHOOT_FIRST = { ascending: false };

export async function fetchProductionPlans() {
  const { data, error } = await selectPlans().order("shoot_date", LATEST_SHOOT_FIRST);
  if (error) throw error;
  return (data ?? []).map(toPlan);
}

export async function fetchProductionPlansByClientId(clientId) {
  const { data, error } = await selectPlans().eq("client_id", clientId).order("shoot_date", LATEST_SHOOT_FIRST);
  if (error) throw error;
  return (data ?? []).map(toPlan);
}

export async function fetchProductionPlanById(id) {
  const { data, error } = await selectPlans().eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toPlan(data) : null;
}

export async function fetchProductionPlansScoped(teamRole, teamMemberId) {
  const scopedIds = await resolveScopedProductionPlanIds(teamRole, teamMemberId);
  if (scopedIds === null) return fetchProductionPlans();
  if (scopedIds.length === 0) return [];
  const { data, error } = await selectPlans().in("id", scopedIds).order("shoot_date", LATEST_SHOOT_FIRST);
  if (error) throw error;
  return (data ?? []).map(toPlan);
}

/** Admins are always kept on the plan team after a save. */
async function withAdmins(row) {
  const plan = toPlan(row);
  await ensureAdminsOnProductionPlan(plan.id, plan.manager_id, plan.shoot_incharge_id);
  return plan;
}

export async function createProductionPlan(input) {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLANS.TABLE)
    .insert(toProductionPlanColumns(input))
    .select(DB.PRODUCTION_PLANS.SELECT)
    .single();
  if (error) throw error;
  return withAdmins(data);
}

export async function updateProductionPlan(id, input) {
  const { data, error } = await supabase
    .from(DB.PRODUCTION_PLANS.TABLE)
    .update(toProductionPlanUpdateColumns(input))
    .eq("id", id)
    .select(DB.PRODUCTION_PLANS.SELECT)
    .single();
  if (error) throw error;
  return withAdmins(data);
}

export async function deleteProductionPlan(id) {
  const { error } = await supabase.from(DB.PRODUCTION_PLANS.TABLE).delete().eq("id", id);
  if (error) throw error;
}

export async function deleteProductionPlansByIds(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return;
  const { error } = await supabase.from(DB.PRODUCTION_PLANS.TABLE).delete().in("id", unique);
  if (error) throw error;
}
