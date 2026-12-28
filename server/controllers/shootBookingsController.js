import { getAllRows } from "../lib/getAllRows";
import { can } from "../lib/permissions";
import { getBusySlots, hasShootStarted, toClock } from "../lib/shootSlots";
import { getTeamMember } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

const TABLE = "dc_shoot_bookings";
const COLUMNS = `id, client_id, production_plan_id, shoot_date, start_time, end_time, notes, status, created_at,
  clients:dc_clients ( client_name ), production_plans:dc_production_plans ( plan_name )`;

const NOT_ALLOWED = { error: "You don't have permission to do that." };

// A row as the screens use it, with the names of its client and plan
function toShootBooking({ clients, production_plans, ...row }) {
  return {
    ...row,
    start_time: toClock(row.start_time),
    end_time: toClock(row.end_time),
    client_name: clients?.client_name ?? "",
    plan_name: production_plans?.plan_name ?? null,
  };
}

// Get the shoots, latest first. Row level security picks them: all for who may read shoots, for a client their own
export async function getShootBookings(_req, res) {
  const query = res.locals.supabase
    .from(TABLE)
    .select(COLUMNS)
    .order("shoot_date", { ascending: false })
    .order("start_time", { ascending: false })
    .order("id");
  const rows = await getAllRows(query);
  res.json(rows.map(toShootBooking));
}

// Get the times that are already taken, for the booking calendar
export async function getShootBusySlots(_req, res) {
  res.json(await getBusySlots(res.locals.supabase));
}

// Mark a booked shoot as completed or cancelled: { status }.
// A client can only cancel, and only before the shoot starts
export async function updateShootBookingStatus(req, res) {
  const { status } = req.body;
  if (!["completed", "cancelled"].includes(status)) return res.status(400).json({ error: "Pick a status from the list." });

  const { supabase } = res.locals;
  const { id } = req.params;
  const member = await getTeamMember(res.locals);
  const isEditor = can(member, "shoots.update");
  if (!isEditor && (member || status !== "cancelled")) return res.status(403).json(NOT_ALLOWED);

  const { data: booking } = await supabase
    .from(TABLE)
    .select("shoot_date, start_time")
    .eq("id", id)
    .maybeSingle()
    .throwOnError();
  if (!booking) return res.status(404).json({ error: "Shoot not found." });
  if (!isEditor && hasShootStarted(booking.shoot_date, toClock(booking.start_time))) {
    return res.status(409).json({ error: "This shoot has already started, so it can't be cancelled." });
  }

  // Only a shoot that is still booked, so nobody turns a finished one around
  const { data } = await supabase
    .from(TABLE)
    .update({ status })
    .eq("id", id)
    .eq("status", "booked")
    .select("id")
    .throwOnError();
  if (!data.length) return res.status(409).json({ error: "This shoot is already completed or cancelled." });
  tellOrganisation(res.locals, "notifications-changed");
  res.json({ success: true });
}

// Delete a shoot. Row level security lets only those with that permission do this
export async function deleteShootBooking(req, res) {
  const { data } = await res.locals.supabase
    .from(TABLE)
    .delete()
    .eq("id", req.params.id)
    .select("id")
    .throwOnError();
  if (!data.length) {
    return res
      .status(404)
      .json({ error: "This shoot could not be deleted. It may already be gone, or you may not have access." });
  }
  res.json({ success: true });
}
