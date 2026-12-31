import { DAY_MS } from "../lib/dates";
import { dateInIndia } from "../lib/indiaTime";

// The periods we ask Meta and Google for. A day is text such as "2026-12-31", as the team in India sees it
const HISTORY_DAYS = 90;
const FOLLOWER_DAYS = 30; // Meta keeps no more
const PART_DAYS = 28; // Meta refuses more than 30 at a time

const addDays = (day, count) => new Date(Date.parse(day) + count * DAY_MS).toISOString().slice(0, 10);

// Meta has no full numbers for today
const getYesterday = () => addDays(dateInIndia(), -1);

// The moment a day starts in India, in seconds, which is how Meta wants `since` and `until`
export const startOfDay = (day) => Date.parse(`${day}T00:00:00+05:30`) / 1000;

// Posts and ads: 90 days, with today
export function getSyncDays() {
  const today = dateInIndia();
  return { from: addDays(today, 1 - HISTORY_DAYS), to: today };
}

// Followers: 30 days, without today
export function getFollowerDays() {
  const to = getYesterday();
  return { from: addDays(to, 1 - FOLLOWER_DAYS), to };
}

// The first and the last moment of these days, for a column that holds moments
export const getMoments = ({ from, to }) => ({
  from: new Date(startOfDay(from) * 1000).toISOString(),
  to: new Date(startOfDay(addDays(to, 1)) * 1000 - 1).toISOString(),
});

// Without a period, "All time" is the last 90 days, without today
function getLastDays() {
  const to = getYesterday();
  return { from: addDays(to, 1 - HISTORY_DAYS), to };
}

// Age, gender and placement: the chosen period as it is
export const getBreakdownDays = ({ from, to }) => (from && to ? { from, to } : getLastDays());

// A Facebook Page: the part of the chosen period that lies in the last 90 days, without today
export function getPageDays({ from, to }) {
  const last = getLastDays();
  if (!from || !to) return last;

  const end = to > last.to ? last.to : to;
  const start = from > end ? end : from;
  return { from: start < last.from ? last.from : start, to: end };
}

// Cuts a period into parts that Meta accepts, oldest first
export function splitDays({ from, to }) {
  const parts = [];
  for (let end = to; end >= from; end = addDays(end, -PART_DAYS)) {
    const start = addDays(end, 1 - PART_DAYS);
    parts.unshift({ from: start < from ? from : start, to: end });
  }
  return parts;
}

// True for a moment, such as when a post went online, inside the days of a sync
export function isInDays(moment, { from, to }) {
  const seconds = Date.parse(moment) / 1000;
  return seconds >= startOfDay(from) && seconds < startOfDay(addDays(to, 1));
}
