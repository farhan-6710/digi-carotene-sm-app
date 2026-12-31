import { isId } from "../lib/checkId";
import { cleanText } from "../lib/cleanText";
import { can } from "../lib/permissions";
import { findSlotProblem, getBusySlots, hasShootStarted, isSlotTaken, SLOT_TAKEN, toClock } from "../lib/shootSlots";
import { getClientId, getTeamMember } from "../lib/signedInUser";
import { tellOrganisation } from "../lib/tellOrganisation";

const TABLE = "dc_shoot_bookings";

const NOT_ALLOWED = { error: "You don't have permission to do that." };
const NOT_FOUND = { error: "Shoot not found." };
const NO_SLOT = { error: "Pick a date, start time and end time." };

// Book a shoot, for the client that is signed in: { shoot_date, start_time, end_time, production_plan_id, notes }
export async function createShootBooking(req, res) {
  const { shoot_date, start_time, end_time, production_plan_id, notes } = req.body;
  if (!shoot_date || !start_time || !end_time) return res.status(400).json(NO_SLOT);

  const { supabase } = res.locals;
  const client_id = await getClientId(res.locals);
  if (!client_id) return res.status(403).json(NOT_ALLOWED);

  // The plan is optional, but it must be one of this client
  if (production_plan_id) {
    const { data: plans } = isId(production_plan_id)
      ? await supabase
          .from("dc_production_plans")
          .select("id")
          .eq("id", production_plan_id)
          .eq("client_id", client_id)
          .throwOnError()
      : { data: [] };
    if (!plans.length) return res.status(400).json({ error: "Pick a plan from the list." });
  }

  const slot = { date: shoot_date, start: start_time, end: end_time };
  const problem = findSlotProblem(slot, await getBusySlots(supabase));
  if (problem) return res.status(409).json({ error: problem });

  const { error } = await supabase.from(TABLE).insert({
    client_id,
    production_plan_id: production_plan_id || null,
    shoot_date,
    start_time,
    end_time,
    notes: cleanText(notes),
  });
  if (isSlotTaken(error)) return res.status(409).json(SLOT_TAKEN);
  if (error) throw error;
  tellOrganisation(res.locals, "shoots-changed");
  res.status(201).json({ success: true });
}

// Why a saved shoot can't move to this time: { status, error }, or null when it can
async function findMoveProblem(supabase, saved, own, wanted) {
  if (saved.status !== "booked" || hasShootStarted(own.date, own.start)) {
    return { status: 400, error: "Only the time of an upcoming shoot can be changed." };
  }
  // Its own time is free for this shoot
  const busy = (await getBusySlots(supabase)).filter((slot) => slot.date !== own.date || slot.start !== own.start);
  const error = findSlotProblem(wanted, busy);
  return error ? { status: 409, error } : null;
}

// Change the notes of a shoot, and its time while it has not started: { shoot_date, start_time, end_time, notes }
export async function updateShootBooking(req, res) {
  const { shoot_date, start_time, end_time, notes } = req.body;
  if (!shoot_date || !start_time || !end_time) return res.status(400).json(NO_SLOT);
  if (!can(await getTeamMember(res.locals), "shoots.update")) return res.status(403).json(NOT_ALLOWED);

  const { supabase } = res.locals;
  const { id } = req.params;
  const { data: saved } = await supabase
    .from(TABLE)
    .select("shoot_date, start_time, end_time, status")
    .eq("id", id)
    .maybeSingle()
    .throwOnError();
  if (!saved) return res.status(404).json(NOT_FOUND);

  const own = { date: saved.shoot_date, start: toClock(saved.start_time), end: toClock(saved.end_time) };
  const hasNewTime = own.date !== shoot_date || own.start !== start_time || own.end !== end_time;
  if (hasNewTime) {
    const wanted = { date: shoot_date, start: start_time, end: end_time };
    const problem = await findMoveProblem(supabase, saved, own, wanted);
    if (problem) return res.status(problem.status).json({ error: problem.error });
  }

  const time = hasNewTime ? { shoot_date, start_time, end_time } : {};
  const { data, error } = await supabase
    .from(TABLE)
    .update({ notes: cleanText(notes), ...time })
    .eq("id", id)
    .select("id");
  if (isSlotTaken(error)) return res.status(409).json(SLOT_TAKEN);
  if (error) throw error;
  if (!data.length) return res.status(404).json(NOT_FOUND);
  tellOrganisation(res.locals, "shoots-changed");
  res.json({ success: true });
}
