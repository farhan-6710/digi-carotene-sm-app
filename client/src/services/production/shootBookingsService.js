import { SHOOT_SLOT_TAKEN_MESSAGE } from "@/features/shoot-bookings/constants/shootBookings";
import { DB } from "@/services/db";
import { supabase } from "@/services/supabaseClient";

/** Postgres exclusion-constraint violation = the slot overlaps a booking. */
const OVERLAP_ERROR_CODE = "23P01";

/** Postgres `time` comes back as "HH:mm:ss"; the app uses "HH:mm". */
const toClock = (value) => value.slice(0, 5);

function toShootBooking(row) {
  const { clients, production_plans, ...rest } = row;
  return {
    ...rest,
    start_time: toClock(row.start_time),
    end_time: toClock(row.end_time),
    client_name: clients?.client_name ?? "",
    plan_name: production_plans?.plan_name ?? null,
  };
}

export async function fetchShootBookings(clientId) {
  let query = supabase
    .from(DB.SHOOT_BOOKINGS.TABLE)
    .select(DB.SHOOT_BOOKINGS.SELECT)
    .order("shoot_date", { ascending: false })
    .order("start_time", { ascending: false });

  if (clientId) {
    query = query.eq("client_id", clientId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(toShootBooking);
}

export async function fetchShootBusySlots(from, to) {
  const { data, error } = await supabase.rpc("fetch_shoot_busy_slots", {
    p_from: from,
    p_to: to,
  });
  if (error) throw error;
  return (data ?? []).map(
    (row) => ({
      date: row.shoot_date,
      start: toClock(row.start_time),
      end: toClock(row.end_time),
    }),
  );
}

export async function createShootBooking(input) {
  const { error } = await supabase.from(DB.SHOOT_BOOKINGS.TABLE).insert({
    client_id: input.clientId,
    production_plan_id: input.productionPlanId,
    shoot_date: input.shootDate,
    start_time: input.startTime,
    end_time: input.endTime,
    notes: input.notes.trim() || null,
  });
  if (error?.code === OVERLAP_ERROR_CODE) throw new Error(SHOOT_SLOT_TAKEN_MESSAGE);
  if (error) throw error;
}

/** Saves the notes, and the new slot when the time changed (`slot` null = keep it). */
export async function updateShootBooking(id, notes, slot) {
  const { error } = await supabase
    .from(DB.SHOOT_BOOKINGS.TABLE)
    .update({
      notes: notes.trim() || null,
      ...(slot ? { shoot_date: slot.date, start_time: slot.start, end_time: slot.end } : {}),
    })
    .eq("id", id);
  if (error?.code === OVERLAP_ERROR_CODE) throw new Error(SHOOT_SLOT_TAKEN_MESSAGE);
  if (error) throw error;
}

export async function updateShootBookingStatus(id, status) {
  const { error } = await supabase
    .from(DB.SHOOT_BOOKINGS.TABLE)
    .update({ status })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteShootBooking(id) {
  // A delete blocked by RLS returns no error, only no rows.
  const { data, error } = await supabase.from(DB.SHOOT_BOOKINGS.TABLE).delete().eq("id", id).select("id");
  if (error) throw error;
  if (!data?.length) throw new Error("This shoot could not be deleted. It may already be gone, or you may not have access.");
}
