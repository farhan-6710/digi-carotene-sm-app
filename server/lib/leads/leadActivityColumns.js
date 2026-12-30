import { isId, isIdList } from "../checkId";
import { cleanText } from "../cleanText";
import { isDate } from "../dates";
import { dateInIndia, isPostTime, timeInIndia, toExactTime } from "../indiaTime";
import { isFilled } from "../isFilled";

const OUTCOMES = ["connected", "no_answer", "busy_call_back", "wrong_number", "not_interested"];
const VENUES = ["client_location", "in_office", "online"];
const PRIORITIES = ["low", "medium", "high"];

const PICK_ASSIGNEE = "Pick an assignee from the list.";

const isDayAndTime = (date, time) => isDate(date) && isPostTime(time);

// True for a full web address. Anything else, such as "javascript:", must never become a link
function isWebAddress(value) {
  const url = URL.parse(value.trim());
  return url?.protocol === "https:" || url?.protocol === "http:";
}

// Why this call can't be saved, or null when it can. Without an owner_id, the owner of the lead gets the activity
export function findCallProblem({ outcome, duration_minutes, owner_id }) {
  if (!OUTCOMES.includes(outcome)) return "Pick an outcome from the list.";
  if (!Number.isFinite(duration_minutes) || duration_minutes <= 0) return "Call duration must be greater than zero.";
  if (owner_id != null && !isId(owner_id)) return PICK_ASSIGNEE;
  return null;
}

// A call that just happened, so it is done, and it was now in India
export const toCallColumns = ({ outcome, duration_minutes, note, owner_id }) => ({
  title: "Call",
  description: cleanText(note),
  status: "completed",
  start_date: dateInIndia(),
  start_time: timeInIndia(),
  duration_minutes,
  outcome,
  owner_id,
});

// Why this meeting can't be saved, or null when it can
export function findMeetingProblem(body) {
  const { title, from_date, from_time, to_date, to_time, venue, meeting_link, owner_id, attendee_ids } = body;
  if (!isFilled(title)) return "Meeting title is required.";
  if (!isDayAndTime(from_date, from_time) || !isDayAndTime(to_date, to_time)) return "Pick when the meeting starts and ends.";
  if (toExactTime({ date: to_date, time: to_time }) <= toExactTime({ date: from_date, time: from_time })) {
    return "The meeting must end after it starts.";
  }
  if (!VENUES.includes(venue)) return "Pick a location from the list.";
  if (isFilled(meeting_link) && !isWebAddress(meeting_link)) return "Enter a full link starting with https://";
  if (owner_id != null && !isId(owner_id)) return PICK_ASSIGNEE;
  if (!isIdList(attendee_ids)) return "Pick attendees from the list.";
  return null;
}

export const toMeetingColumns = (body) => ({
  title: body.title.trim(),
  status: "pending",
  from_date: body.from_date,
  from_time: body.from_time,
  to_date: body.to_date,
  to_time: body.to_time,
  venue: body.venue,
  meeting_link: cleanText(body.meeting_link),
  owner_id: body.owner_id,
  attendee_ids: body.attendee_ids,
});

// Why this task can't be saved, or null when it can
export function findTaskProblem({ title, eta_date, eta_time, priority, owner_id }) {
  if (!isFilled(title)) return "Task name is required.";
  if (!isDayAndTime(eta_date, eta_time)) return "Pick when the task is due.";
  if (!PRIORITIES.includes(priority)) return "Pick a priority from the list.";
  if (owner_id != null && !isId(owner_id)) return PICK_ASSIGNEE;
  return null;
}

export const toTaskColumns = ({ title, eta_date, eta_time, priority, owner_id }) => ({
  title: title.trim(),
  status: "pending",
  eta_date,
  eta_time,
  priority,
  owner_id,
});
