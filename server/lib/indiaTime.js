// The team works in India, but the server runs in UTC. These give the date and time as the team sees them
const INDIA = { timeZone: "Asia/Kolkata" };
const TIME_PATTERN = /^(0?[1-9]|1[0-2]):([0-5]\d) (AM|PM)$/i;

// True for a time as posts have it, such as "9:30 AM"
export const isPostTime = (value) => TIME_PATTERN.test(value);

// Today's date in India, such as "2026-12-31". Swedish writes dates this way
export const dateInIndia = () => new Date().toLocaleDateString("sv-SE", INDIA);

// The time in India now on a 24-hour clock, such as "09:30"
export const clockInIndia = () =>
  new Date().toLocaleTimeString("sv-SE", { ...INDIA, hour: "2-digit", minute: "2-digit" });

// The time in India now, such as "9:30 AM". Some versions put a special space before AM, so make it a normal one
export const timeInIndia = () =>
  new Date().toLocaleTimeString("en-US", { ...INDIA, hour: "numeric", minute: "2-digit" }).replace(/\s/g, " ");

// The exact moment of a day and time in India: "2026-12-31" and "9:30 AM"
export function toExactTime({ date, time }) {
  const [, hour, minute, period] = time.match(TIME_PATTERN);
  const hour24 = (Number(hour) % 12) + (period.toUpperCase() === "PM" ? 12 : 0);
  return new Date(`${date}T${String(hour24).padStart(2, "0")}:${minute}:00+05:30`);
}

// True when this date and time in India are over
export const isPastInIndia = (dateAndTime) => toExactTime(dateAndTime) < new Date();

// The day and time in India of an exact time: { date: "2026-12-31", time: "9:30 AM" }
export function toIndiaDateAndTime(exactTime) {
  const moment = new Date(exactTime);
  return {
    date: moment.toLocaleDateString("sv-SE", INDIA),
    time: moment.toLocaleTimeString("en-US", { ...INDIA, hour: "numeric", minute: "2-digit" }).replace(/\s/g, " "),
  };
}
