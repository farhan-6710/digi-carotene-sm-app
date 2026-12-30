import { getPage } from "../lib/getPage";
import { clockInIndia, dateInIndia } from "../lib/indiaTime";
import { quoteForOr, toSearchPattern } from "../lib/searchPattern";
import { SHOOT_COLUMNS, toShootBooking } from "../lib/shootRow";

// As many as a table shows on a page
const PAGE_SIZE = 30;

// The choices above the list. A booked shoot is upcoming until it starts, then someone has to complete it
const SHOWS = {
  booked: (query, today, now) =>
    query.eq("status", "booked").or(`shoot_date.gt.${today},and(shoot_date.eq.${today},start_time.gt."${now}")`),
  "to-complete": (query, today, now) =>
    query.eq("status", "booked").or(`shoot_date.lt.${today},and(shoot_date.eq.${today},start_time.lte."${now}")`),
  completed: (query) => query.eq("status", "completed"),
  cancelled: (query) => query.eq("status", "cancelled"),
};

// Keep only shoots with this text in the name of the client, the name of the plan or the notes
function searchShoots(query, pattern) {
  if (!pattern) return query;
  return query
    .filter("found_client.client_name", "imatch", pattern)
    .filter("found_plan.plan_name", "imatch", pattern)
    .or(`notes.imatch.${quoteForOr(pattern)},found_client.not.is.null,found_plan.not.is.null`);
}

// Get one page of the shoots for the team: ?show= is one of SHOWS, ?search= a text, and the first page is ?page=0.
// Upcoming shoots come soonest first, the others latest first. counts: how many shoots each choice has
export async function getTeamShoots(req, res) {
  const { show, search } = req.query;
  if (!Object.hasOwn(SHOWS, show)) return res.status(400).json({ error: "Pick what to show from the list." });

  const pattern = toSearchPattern(search);
  const today = dateInIndia();
  const now = clockInIndia();
  const findShoots = (choice, columns, options) => {
    // These two are only for the search. They are empty when the name does not match
    const found = pattern ? ", found_client:dc_clients (), found_plan:dc_production_plans ()" : "";
    const query = res.locals.supabase.from("dc_shoot_bookings").select(columns + found, options);
    return searchShoots(SHOWS[choice](query, today, now), pattern);
  };

  // Count every choice. One row comes along, because a count without rows would hide why a filter was refused
  const counted = await Promise.all(
    Object.keys(SHOWS).map(async (choice) => {
      const { count } = await findShoots(choice, "id", { count: "exact" }).limit(1).throwOnError();
      return [choice, count];
    }),
  );
  const counts = Object.fromEntries(counted);
  const { page, page_count, first, last } = getPage(req.query.page, counts[show], PAGE_SIZE);

  const isSoonestFirst = show === "booked";
  const { data } = await findShoots(show, SHOOT_COLUMNS)
    .order("shoot_date", { ascending: isSoonestFirst })
    .order("start_time", { ascending: isSoonestFirst })
    .order("id")
    .range(first, last)
    .throwOnError();
  // Without the two parts for the search
  const rows = data.map(({ found_client: _client, found_plan: _plan, ...row }) => toShootBooking(row));
  res.json({ rows, total: counts[show], page, page_count, counts });
}
