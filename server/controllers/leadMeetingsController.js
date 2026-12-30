import { isId } from "../lib/checkId";
import { getPage } from "../lib/getPage";
import { dateInIndia } from "../lib/indiaTime";
import { quoteForOr, toSearchPattern } from "../lib/searchPattern";

// As many as a table shows on a page
const PAGE_SIZE = 30;
const COLUMNS = `id, lead_id, title, description, status, from_date, from_time, to_date, to_time, venue, meeting_link,
  owner_id, attendee_ids, lead:dc_leads!inner ( name, stage, owner_id )`;

// Where a meeting belongs: "past" when it is done, else "upcoming" from today on, else "no_result"
const WHENS = {
  upcoming: (query, today) => query.neq("status", "completed").gte("from_date", today),
  no_result: (query, today) => query.neq("status", "completed").lt("from_date", today),
  past: (query) => query.eq("status", "completed"),
};

// Keep only meetings with this text in their title, their description or the name of the lead
function searchMeetings(query, pattern) {
  if (!pattern) return query;
  const text = quoteForOr(pattern);
  return query
    .filter("found_lead.name", "imatch", pattern)
    .or(`title.imatch.${text},description.imatch.${text},found_lead.not.is.null`);
}

// Get one page of the meetings with leads that are not deleted. ?when= is one of WHENS, ?person= the id of who leads the
// meeting or comes along, ?search= a text, and the first page is ?page=0. Upcoming meetings come soonest first, the
// others latest first. counts: how many meetings each of WHENS has
export async function getLeadMeetings(req, res) {
  const { when, person, search } = req.query;
  if (!Object.hasOwn(WHENS, when)) return res.status(400).json({ error: "Pick what to show from the list." });
  if (person && !isId(person)) return res.status(400).json({ error: "Pick a person from the list." });

  const pattern = toSearchPattern(search);
  const today = dateInIndia();
  const findMeetings = (choice, columns, options) => {
    // This one is only for the search. It is empty when the name does not match
    const found = pattern ? ", found_lead:dc_leads ()" : "";
    const query = res.locals.supabase
      .from("dc_lead_meetings")
      .select(columns + found, options)
      .is("lead.deleted_at", null);
    if (person) query.or(`owner_id.eq.${person},attendee_ids.cs.{${person}}`);
    return searchMeetings(WHENS[choice](query, today), pattern);
  };

  // Count every choice. One row comes along, because a count without rows would hide why a filter was refused
  const counted = await Promise.all(
    Object.keys(WHENS).map(async (choice) => {
      const { count } = await findMeetings(choice, "id, lead:dc_leads!inner ()", { count: "exact" }).limit(1).throwOnError();
      return [choice, count];
    }),
  );
  const counts = Object.fromEntries(counted);
  const { page, page_count, first, last } = getPage(req.query.page, counts[when], PAGE_SIZE);

  // The time is saved as text, such as "9:30 AM", so a function in the database gives the moment to sort by
  const { data } = await findMeetings(when, COLUMNS)
    .order("dc_meeting_starts_at", { ascending: when === "upcoming" })
    .order("id")
    .range(first, last)
    .throwOnError();
  const rows = data.map(({ found_lead: _lead, ...row }) => row);
  res.json({ rows, total: counts[when], page, page_count, counts });
}
