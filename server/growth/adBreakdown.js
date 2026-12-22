import { cleanMetaId } from "./accountIds";
import { toCell } from "./breakdownNumbers";
import { buildBreakdown } from "./breakdownRows";
import { ADS_VERSION, getAllFromMeta } from "./callMeta";
import { getBreakdownDays } from "./growthDates";
import { extractResultActionTypes } from "./metaResults";

// Meta gives the position only together with the platform
const PLACEMENT = "publisher_platform,platform_position";
const NUMBERS = "spend,impressions,reach,clicks,cpm,frequency,actions";

// Placement stands alone, and age comes before gender
export function orderBreakdowns(breakdowns) {
  if (breakdowns.includes("placement")) return ["placement"];
  return ["age", "gender"].filter((name) => breakdowns.includes(name));
}

// Asks Meta for the numbers of a campaign, ad set or ad by age, gender or placement: { rows, total }.
// `level` is campaign, adset or ad, and `itemId` is Meta's id of it
export async function getAdBreakdown(account, { level, itemId, breakdowns, from, to }) {
  const adAccountId = cleanMetaId(account.ad_account_id);
  const days = getBreakdownDays({ from, to });
  const ordered = orderBreakdowns(breakdowns);

  const getNumbers = (by) => {
    const params = {
      time_range: JSON.stringify({ since: days.from, until: days.to }),
      level,
      filtering: JSON.stringify([{ field: `${level}.id`, operator: "IN", value: [itemId] }]),
    };
    if (by) params.breakdowns = by;
    // Meta refuses `results` for a placement
    if (by === PLACEMENT) return getAllFromMeta(ADS_VERSION, `${adAccountId}/insights`, { ...params, fields: NUMBERS });
    return getAllFromMeta(ADS_VERSION, `${adAccountId}/insights`, {
      ...params,
      fields: `${NUMBERS},results`,
      use_unified_attribution_setting: "true",
    });
  };
  const toCells = (insights, resultTypes) => insights.map((row) => toCell(row, resultTypes)).filter(Boolean);

  if (ordered[0] === "placement") {
    // The numbers without a breakdown say which actions are the results
    const [insights, totals] = await Promise.all([getNumbers(PLACEMENT), getNumbers()]);
    return buildBreakdown(ordered, toCells(insights, extractResultActionTypes(totals)));
  }

  const [insights, byAge] = await Promise.all([
    getNumbers(ordered.join(",")),
    ordered.length === 2 ? getNumbers("age") : [],
  ]);
  return buildBreakdown(ordered, toCells(insights), toCells(byAge));
}
