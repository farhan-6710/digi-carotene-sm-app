import { isId } from "../checkId";
import { cleanText } from "../cleanText";
import { isDate } from "../dates";
import { isFilled } from "../isFilled";

export const PLAN_COLUMNS = `id, client_id, plan_name, plan_description, shoot_date, reels_count, images_count,
  carousels_count, manager_id, shoot_incharge_id, created_by, created_at, updated_at, clients:dc_clients ( id, client_name ),
  manager:dc_team_members!manager_id ( id, member_name ),
  shoot_incharge:dc_team_members!shoot_incharge_id ( id, member_name )`;

export const PLAN_NOT_FOUND = { error: "Production plan not found." };

const isCount = (value) => Number.isInteger(value) && value >= 0;

// Why this plan can't be saved, or null when it can. The form shows this text in a toast
export function findPlanProblem(plan) {
  if (!plan.client_id) return "Please select a client.";
  if (!isId(plan.client_id)) return "Pick a client from the list.";
  if (!isFilled(plan.plan_name)) return "Plan name is required.";
  if (!plan.shoot_date) return "Please select a shoot date.";
  if (!isDate(plan.shoot_date)) return "Enter a valid shoot date.";
  if (!plan.manager_id) return "Please select a manager.";
  if (!isId(plan.manager_id)) return "Pick a manager from the list.";
  if (!plan.shoot_incharge_id) return "Please select a shoot incharge.";
  if (!isId(plan.shoot_incharge_id)) return "Pick a shoot incharge from the list.";
  if (!isCount(plan.reels_count)) return "Reels count must be a non-negative number.";
  if (!isCount(plan.images_count)) return "Images count must be a non-negative number.";
  if (!isCount(plan.carousels_count)) return "Carousels count must be a non-negative number.";
  return null;
}

// The columns to save
export function toPlanColumns(plan) {
  return {
    client_id: plan.client_id,
    plan_name: plan.plan_name.trim(),
    plan_description: cleanText(plan.plan_description),
    shoot_date: plan.shoot_date,
    reels_count: plan.reels_count,
    images_count: plan.images_count,
    carousels_count: plan.carousels_count,
    manager_id: plan.manager_id,
    shoot_incharge_id: plan.shoot_incharge_id,
  };
}
