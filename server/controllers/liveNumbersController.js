import { AD_ACCOUNT_COLUMNS, ORGANIC_ACCOUNT_COLUMNS } from "../results/accountColumns";
import { getAdBreakdown } from "../results/adBreakdown";
import { getFacebookNumbers } from "../results/facebookPage";
import { readKey } from "../results/readKey";
import { isCalendarDate } from "../lib/dates";

// Numbers that are not stored: each request asks Meta. The ids for Meta come from our own row, which row level security
// lets the user see or not, because the key of the organisation can read the accounts of all its clients

const BREAKDOWNS = ["age", "gender", "placement"];
const NOT_VALID = { error: "The request is not valid." };

// A period needs both days or none
function isPeriod({ from, to }) {
  if (from === undefined && to === undefined) return true;
  return isCalendarDate(from) && isCalendarDate(to) && from <= to;
}

// Get the numbers of a campaign, ad set or ad by age, gender or placement, such as ?breakdowns=age,gender
export const getBreakdown = (level) => async (req, res) => {
  const { itemId } = req.params;
  const { ad_account_id, from, to } = req.query;
  const breakdowns = String(req.query.breakdowns).split(",");
  const isValid = /^\d+$/.test(itemId) && breakdowns.every((name) => BREAKDOWNS.includes(name));
  if (!isValid || !isPeriod({ from, to })) return res.status(400).json(NOT_VALID);

  const { data: account } = await res.locals.supabase
    .from("dc_growth_ad_accounts")
    .select(AD_ACCOUNT_COLUMNS)
    .eq("id", ad_account_id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Ad account not found." });
  if (account.platform !== "meta_ads") return res.status(400).json({ error: "Only Meta has these numbers." });

  const key = await readKey(res.locals.supabase, account.platform);
  res.json(await getAdBreakdown(account, { level, itemId, breakdowns, from, to, key }));
};

// Get the daily numbers and the posts of a Facebook Page
export async function getFacebookPageNumbers(req, res) {
  const { from, to } = req.query;
  if (!isPeriod({ from, to })) return res.status(400).json(NOT_VALID);

  const { data: account } = await res.locals.supabase
    .from("dc_growth_organic_accounts")
    .select(ORGANIC_ACCOUNT_COLUMNS)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!account) return res.status(404).json({ error: "Account not found." });
  if (account.platform !== "facebook") return res.status(400).json({ error: "This account is not a Facebook Page." });

  const key = await readKey(res.locals.supabase, account.platform);
  res.json(await getFacebookNumbers(account, { from, to }, key));
}
