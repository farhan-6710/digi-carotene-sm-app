import { toClock } from "./shootSlots";

// The columns of a shoot that the screens show
export const SHOOT_COLUMNS = `id, client_id, production_plan_id, shoot_date, start_time, end_time, notes, status, created_at,
  clients:dc_clients ( client_name ), production_plans:dc_production_plans ( plan_name )`;

// A row as the screens use it, with the names of its client and plan
export function toShootBooking({ clients, production_plans, ...row }) {
  return {
    ...row,
    start_time: toClock(row.start_time),
    end_time: toClock(row.end_time),
    client_name: clients?.client_name ?? "",
    plan_name: production_plans?.plan_name ?? null,
  };
}
