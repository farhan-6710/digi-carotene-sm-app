const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// True for an id as our database makes them
export function isId(value) {
  return UUID_PATTERN.test(value);
}

// True for a list of ids
export const isIdList = (value) => Array.isArray(value) && value.every((id) => typeof id === "string" && isId(id));

// For router.param("id", checkId): an address with a broken id has no row behind it
export function checkId(_req, res, next, id) {
  if (!isId(id)) return res.status(404).json({ error: "This address does not exist." });
  next();
}

// Every address with ad numbers needs ?ad_account_id=. Row level security decides whether the user may see that account
export function checkAdAccountId(req, res, next) {
  if (!isId(req.query.ad_account_id)) return res.status(400).json({ error: "Pick an ad account." });
  next();
}
