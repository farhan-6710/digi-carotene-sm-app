const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// True for an id as our database makes them
export function isId(value) {
  return UUID_PATTERN.test(value);
}

// For router.param("id", checkId): an address with a broken id has no row behind it
export function checkId(_req, res, next, id) {
  if (!isId(id)) return res.status(404).json({ error: "This address does not exist." });
  next();
}
