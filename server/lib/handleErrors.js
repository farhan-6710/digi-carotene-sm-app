import { toDatabaseAnswer } from "./databaseErrors";

// Turns any error into a clean answer. Express sends the errors of every route here
export function handleErrors(err, _req, res, _next) {
  // Supabase refused the login request, or the body is too large or not JSON
  if (err.status < 500) return res.status(err.status).json({ error: err.publicMessage ?? "The request is not valid." });

  // A database error is logged without its details, because those hold the values of the row
  const isDatabaseError = "details" in err;
  console.error(isDatabaseError ? `Database error ${err.code}: ${err.message}` : err);

  const [status, error] = toDatabaseAnswer(err) ?? [500, "Something went wrong. Please try again."];
  res.status(status).json({ error });
}
