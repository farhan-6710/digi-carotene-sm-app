import type { ProductionPlanRow } from "@/features/production-planner/types/rows";
import type {
  CreateProductionPlanInput,
  ProductionPlan,
  UpdateProductionPlanInput,
} from "@/features/production-planner/types/types";
import { pickRelation } from "@/shared/utils/pickRelation";

export function mapProductionPlanRow(row: ProductionPlanRow): ProductionPlan {
  const client = pickRelation(row.clients);
  const manager = pickRelation(row.manager);
  const shootIncharge = pickRelation(row.shoot_incharge);

  return {
    id: row.id,
    client_id: row.client_id,
    plan_name: row.plan_name,
    plan_description: row.plan_description,
    shoot_date: row.shoot_date,
    reels_count: row.reels_count,
    images_count: row.images_count,
    carousels_count: row.carousels_count,
    manager_id: row.manager_id,
    shoot_incharge_id: row.shoot_incharge_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    clients: client
      ? { id: client.id, client_name: client.client_name }
      : null,
    manager: manager
      ? { id: manager.id, member_name: manager.member_name }
      : null,
    shoot_incharge: shootIncharge
      ? { id: shootIncharge.id, member_name: shootIncharge.member_name }
      : null,
  };
}

export function toProductionPlanColumns(input: CreateProductionPlanInput) {
  return {
    client_id: input.clientId,
    plan_name: input.planName,
    plan_description: input.planDescription || null,
    shoot_date: input.shootDate,
    reels_count: input.reelsCount,
    images_count: input.imagesCount,
    carousels_count: input.carouselsCount,
    manager_id: input.managerId,
    shoot_incharge_id: input.shootInchargeId,
  };
}

/** Only the fields present in the input. */
export function toProductionPlanUpdateColumns(input: UpdateProductionPlanInput) {
  const cols: Record<string, unknown> = {};
  if (input.clientId !== undefined) cols.client_id = input.clientId;
  if (input.planName !== undefined) cols.plan_name = input.planName;
  if (input.planDescription !== undefined)
    cols.plan_description = input.planDescription;
  if (input.shootDate !== undefined) cols.shoot_date = input.shootDate;
  if (input.reelsCount !== undefined) cols.reels_count = input.reelsCount;
  if (input.imagesCount !== undefined) cols.images_count = input.imagesCount;
  if (input.carouselsCount !== undefined)
    cols.carousels_count = input.carouselsCount;
  if (input.managerId !== undefined) cols.manager_id = input.managerId;
  if (input.shootInchargeId !== undefined)
    cols.shoot_incharge_id = input.shootInchargeId;
  return cols;
}
