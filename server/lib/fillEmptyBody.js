// A request without a body gets an empty one, so every controller can read req.body
export function fillEmptyBody(req, _res, next) {
  req.body ??= {};
  next();
}
