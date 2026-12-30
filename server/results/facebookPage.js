import { getAllFromMeta, getFromMeta, getPageKey, PAGES_VERSION } from "./callMeta";
import { buildFacebookNumbers } from "./facebookRows";
import { getPageDays, splitDays, startOfDay } from "./resultsDates";

const PAGE_NUMBERS = "page_media_view,page_post_engagements,page_daily_follows_unique";
const POST_FIELDS =
  "id,message,created_time,shares,comments.summary(total_count),reactions.summary(total_count)";

// Asks Meta for the numbers and posts of a Facebook Page in the chosen period. They are not stored.
// `key` is the Meta key of the organisation
export async function getFacebookNumbers(account, period, key) {
  const pageId = account.account_id;
  const days = getPageDays(period);
  const pageKey = await getPageKey(pageId, { key });

  const [parts, posts] = await Promise.all([
    Promise.all(
      splitDays(days).map(({ from, to }) =>
        getFromMeta(
          PAGES_VERSION,
          `${pageId}/insights`,
          { metric: PAGE_NUMBERS, period: "day", since: startOfDay(from), until: startOfDay(to) },
          { key: pageKey },
        ),
      ),
    ),
    getAllFromMeta(PAGES_VERSION, `${pageId}/posts`, { fields: POST_FIELDS, limit: "50" }, { key: pageKey }),
  ]);
  const insights = parts.flatMap((part) => part.data ?? []);
  return buildFacebookNumbers({ followers: account.followers, days, insights, posts });
}
