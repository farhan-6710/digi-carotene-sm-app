import { pickRelation } from "@/utils/shared/pickRelation";

// A production plan of a share link, in the shape that our server gives a plan.
// Supabase returns nested relations as either an object or an array
export function mapProductionPlanRow(row) {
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
