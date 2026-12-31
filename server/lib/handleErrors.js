import { NOT_ALLOWED } from "./permissions";

// What people see for a database error, by its Postgres code: [status, text]
const MISSING_DETAILS = [400, "Some details are missing or not valid."];
const ANSWERS = {
  "22P02": MISSING_DETAILS, // text where a number or id belongs
  "22P05": MISSING_DETAILS, // a character that text can't hold
  22003: MISSING_DETAILS, // a number that is too large
  22007: MISSING_DETAILS, // not a date
  22008: MISSING_DETAILS, // a date that does not exist
  23502: MISSING_DETAILS, // an empty required column
  23514: MISSING_DETAILS, // a value the column does not allow
  23503: [409, "This is still linked to other records, so it can't be changed or removed."],
  23505: [409, "This already exists."],
  42501: [403, NOT_ALLOWED.error],
};

// Our own rules in the database (raise exception) write their messages for people
const OWN_RULE = "P0001";

// The [status, text] to send for a database error, or undefined when it says nothing useful to people
export function toDatabaseAnswer(error) {
  if (error.code === OWN_RULE) return [400, error.message];
  return ANSWERS[error.code];
}

// Any error as [status, text for people]. What only we may see is logged
export function toErrorAnswer(err) {
  // Our own check, or Supabase refused the login request, or the body is too large or not JSON
  if (err.status < 500) return [err.status, err.publicMessage ?? "The request is not valid."];

  // A database error is logged without its details, because those hold the values of the row
  const isDatabaseError = "details" in err;
  console.error(isDatabaseError ? `Database error ${err.code}: ${err.message}` : err);

  return toDatabaseAnswer(err) ?? [500, "Something went wrong. Please try again."];
}

// Turns any error into a clean answer. Express sends the errors of every route here
export function handleErrors(err, _req, res, _next) {
  const [status, error] = toErrorAnswer(err);
  res.status(status).json({ error });
}
