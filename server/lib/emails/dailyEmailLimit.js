import { dateInIndia } from "../indiaTime";
import { providerError } from "../providerError";

// How many people the emails of one organisation may reach on one day in India
export const DAILY_EMAIL_LIMIT = 100;
const LIMIT_REACHED = `Today's limit of ${DAILY_EMAIL_LIMIT} emails for your organisation is reached. Try again tomorrow.`;

// How many people each organisation emailed today, and which organisations heard that this is the limit.
// In memory, because there is one server
let day = null;
const counts = new Map();
const loggedIds = new Set();

// Count the people of an email before it goes out. Throws when they are too many for today, and then counts nobody.
// isLimitReached: the next email would be refused too
export function countEmails(organisationId, people) {
  if (day !== dateInIndia()) {
    day = dateInIndia();
    counts.clear();
    loggedIds.clear();
  }

  const newCount = (counts.get(organisationId) ?? 0) + people;
  if (newCount <= DAILY_EMAIL_LIMIT) {
    counts.set(organisationId, newCount);
    return;
  }
  if (!loggedIds.has(organisationId)) console.error(`The daily email limit is reached for organisation ${organisationId}`);
  loggedIds.add(organisationId);
  throw Object.assign(providerError(LIMIT_REACHED), { status: 429, isLimitReached: true });
}
