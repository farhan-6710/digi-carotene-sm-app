import { toDatabaseAnswer } from "./databaseErrors";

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
