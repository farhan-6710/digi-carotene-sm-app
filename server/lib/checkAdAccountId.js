import { isId } from "./checkId";

// Every address with ad numbers needs ?ad_account_id=. Row level security decides whether the user may see that account
export function checkAdAccountId(req, res, next) {
  if (!isId(req.query.ad_account_id)) return res.status(400).json({ error: "Pick an ad account." });
  next();
}
