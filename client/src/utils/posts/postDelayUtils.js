export function parseDateTime(dateStr, timeStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (!year || !month || !day) return null;

  const timeMatch = timeStr.trim().match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!timeMatch) return null;

  let hours = parseInt(timeMatch[1], 10);
  const minutes = parseInt(timeMatch[2], 10);
  const period = timeMatch[3].toUpperCase();

  if (period === "PM" && hours < 12) {
    hours += 12;
  } else if (period === "AM" && hours === 12) {
    hours = 0;
  }

  return new Date(year, month - 1, day, hours, minutes);
}

// Whether a post went out later than planned
export function isPostedLate(toBePostedDate, toBePostedTime, postedDate, postedTime) {
  if (!postedDate || !postedTime) return false;

  const planned = parseDateTime(toBePostedDate, toBePostedTime);
  const posted = parseDateTime(postedDate, postedTime);
  return Boolean(planned && posted) && posted > planned;
}
