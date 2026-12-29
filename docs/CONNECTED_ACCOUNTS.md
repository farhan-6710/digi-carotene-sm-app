# Connected accounts

How the numbers of Instagram, Facebook Pages, Meta Ads and Google Ads get from the button to the screen. For developers.

- Setup of the keys and accounts, and what to do when it fails: [CONNECT_META_AND_GOOGLE](./CONNECT_META_AND_GOOGLE.md)
- What the pages show: [PRD](./PRD.md#social-media-and-ads)

## Overview

| Platform | Key | Stored | Always live |
|----------|-----|--------|-------------|
| Instagram | Meta | posts of 90 days, new followers of 30 days (Meta keeps no more) | |
| Facebook Page | Meta | name and followers, once, when it is connected | everything else |
| Meta Ads | Meta | campaigns, ad sets and ads per day, 90 days | age, gender and placement |
| Google Ads | Google Ads | the same as Meta Ads | |

Each update replaces only the days it loaded. Older days stay until the account is removed. Nothing updates by itself: there is no scheduled job.

## The way of a load

1. **Client:** `ConnectedAccountsPage` or an "Update numbers" button → `useSyncProgress` / `useAccountRefetch` → `growthSyncService.js`. `freshToken()` first renews a login with less than 15 minutes left, so it lasts until the save.
2. **Server:** `growthConnectController` (connect) or `growthSyncController` (update) checks the values and the account, and gets the key with `readKey.js`.
3. `sendSteps` keeps the answer open and sends the progress.
4. **Connect only:** `readAccount.js` reads the account at Meta or Google. This proves that the key may use it. Then `connectAccount.js` saves the row.
5. `syncAccount.js` picks `syncInstagram.js`, `syncMetaAds.js` or `syncGoogleAds.js`. Each loads everything first.
6. `saveRows.js` writes the new rows over the old ones, deletes what is gone within the loaded days, then the time of the update is noted.

So when a load fails, or someone cancels or loses the connection, the old numbers stay. Once saving has started it is finished, even if the user leaves. When only the load after connecting fails, the account stays and the list offers "Load numbers".

The IDs we send to Meta and Google come from our own row, never from the request of an update. A key can read every client's account.

### Addresses

All are under `/growth`.

| Address | Does |
|---------|------|
| `GET`, `POST /organic-accounts`, `PUT`, `DELETE /organic-accounts/:id` | list, connect, edit, remove (Instagram and Facebook) |
| `POST /organic-accounts/:id/sync` | update an Instagram account |
| `GET /organic-accounts/:id/facebook-numbers` | live numbers of a Page |
| `GET`, `POST /ad-accounts`, `PUT`, `DELETE /ad-accounts/:id`, `POST /ad-accounts/:id/sync` | the same for ads |
| `GET /instagram-profiles`, `/instagram-posts`, `/instagram-posts/:postId`, `/instagram-followers` | stored Instagram numbers |
| `GET /campaigns`, `/campaigns/:id`, `/adsets/:id`, `/ads/:id` | stored ad numbers |
| `GET /campaigns/:id/breakdown`, also for `/adsets` and `/ads` | live numbers by age and gender, or placement (Meta only) |

Who may connect and see accounts: [SECURITY](./SECURITY.md).

### The answer in parts

A connect or update takes minutes, so the answer is `application/x-ndjson`: one line of JSON per step.

```
{"completed":1,"total":5,"label":"Loading campaigns and ads…"}
{"result":{…}}
```

- The last line is `result` or `error`. An answer without one is an error.
- An empty line every 15 seconds keeps a quiet connection open.
- Closing the request stops the load, until saving starts.
- Which account is being loaded is kept in memory, and a second update of it is refused. So the server must run as **one instance**.

## Tables

| Table | Holds |
|-------|-------|
| `dc_growth_organic_accounts`, `dc_growth_ad_accounts` | the connected accounts, their client and the time of the last update |
| `dc_growth_organic_profiles` | the Instagram profile |
| `dc_growth_organic_posts`, `dc_growth_organic_daily_followers` | Instagram posts, new followers per day |
| `dc_growth_adsets`, `dc_growth_ads` | the current ad sets and ads |
| `dc_growth_campaign_daily_metrics`, `dc_growth_adset_daily_metrics`, `dc_growth_ad_daily_metrics` | the numbers per day |
| `dc_organisation_keys` | the encrypted keys |

Removing an account removes its numbers. Deleting a client keeps the account, without a client.

## Meta

`callMeta.js` makes every call to `https://graph.facebook.com`. It checks the path, follows the pages of a list only on Meta's own host, stops after 60 seconds, and keeps the key out of answers and logs.

**Version:** v27.0 for ads, Pages and Instagram, in `META_VERSION` at the top of the file. It came out on 4 November 2026. Meta has not named its end yet ([dates](https://developers.facebook.com/documentation/development/graph-api/changelog)):

- **Pages and Instagram:** two years after the next version comes out ([rule](https://developers.facebook.com/docs/graph-api/guides/versioning)).
- **Ads:** at least 90 days after the next version comes out ([rule](https://developers.facebook.com/documentation/ads-commerce/marketing-api/overview/versioning)). So look at the dates after each new version. Meta may refuse calls to an ended version, or answer them with a newer one.

The permissions of the key are in the [guide](./CONNECT_META_AND_GOOGLE.md#create-the-key). A new endpoint may need another one: add it there too.

### Instagram

| Call | For | Permission |
|------|-----|------------|
| `/{id}?fields=username,name,followers_count` | profile | `instagram_basic` |
| `/{id}/media` | posts, 100 per page | `instagram_basic` |
| `/{post}/insights`, metrics `reach`, `views`, `saved`, `shares`, `reposts` | numbers of one post | `instagram_manage_insights` |
| `/{id}/insights`, metric `follower_count` per day | new followers | `instagram_manage_insights` |

All four also need `pages_read_engagement`, and `ads_read` or `business_management` when the access comes through a business portfolio.

- Views are stored as impressions, because newer posts have no impressions.
- Each number of a post is its own call, because one refused number would refuse them all. A number that Meta refuses for one post counts as 0. Errors about the whole load (too many calls, an outage, a bad key) stop the update.
- Meta gives no `follower_count` for an account with fewer than 100 followers, and its numbers can be up to 48 hours late ([official](https://developers.facebook.com/documentation/instagram-platform/api-reference/instagram-user/insights)).

### Facebook Pages

Meta gives the numbers of a Page only to the Page's own token. So `facebookPage.js` first asks for it with `/{id}?fields=access_token`, and never stores it.

| Call, with the Page's token | For | Permission |
|------|-----|------------|
| `/{id}?fields=name,fan_count,followers_count` | name and followers, when connecting | `pages_read_engagement` |
| `/{id}/insights`, metrics `page_media_view`, `page_post_engagements`, `page_daily_follows_unique` | numbers per day | `read_insights`, `pages_read_engagement` |
| `/{id}/posts` with shares, comments and reactions | posts | `pages_read_engagement`, `pages_read_user_content` |

The period is cut to the last 90 days, without today. Meta has Page numbers only for Pages with 100 likes or more ([official](https://developers.facebook.com/docs/graph-api/reference/insights)).

### Meta Ads

All calls need `ads_read`.

| Call | For |
|------|-----|
| `/act_{id}?fields=name,currency,account_status` | check when connecting |
| `/act_{id}/campaigns`, `/adsets`, `/ads` | names, status, goal, targeting, picture and text |
| `/act_{id}/insights` per day, for campaigns, ad sets and ads | spend, impressions, reach, clicks, CPM, frequency, results, actions |
| `/act_{id}/insights` with `breakdowns` | age and gender, or placement. Live, never stored |

- The placements of an ad set are inside its `targeting`. It has no fields of its own for them ([official](https://developers.facebook.com/documentation/ads-commerce/marketing-api/reference/ad-campaign)). When Meta picks the placements itself, there are none.
- Meta ignores `use_unified_attribution_setting` since June 2025 and always counts like Ads Manager ([official](https://developers.facebook.com/documentation/ads-commerce/marketing-api/out-of-cycle-changes/occ-2025)).

Meta refuses long periods, so 90 days are loaded in parts of 28 days, one after the other.

## Google Ads

`callGoogle.js` makes every call.

1. **Sign in:** a note signed with the service account's key goes to `https://oauth2.googleapis.com/token`, for the scope `adwords`. The answer works for an hour and is used for one load only.
2. **Read:** `POST https://googleads.googleapis.com/v25/customers/{customer}/googleAds:search`, with the manager account in the header `login-customer-id`. No developer token is sent ([Google ignores them](https://developers.google.com/google-ads/api/docs/api-policy/developer-token)).

Connecting reads `customer` once. An update runs five queries: `ad_group` and `ad_group_ad` for the lists, then `campaign`, `ad_group` and `ad_group_ad` per day.

- Ad groups and ads are stored as ad sets and ads, so both platforms share the screens.
- Google has no reach or frequency here: reach holds the impressions, and frequency is 0. There are no pictures or texts of ads.
- An unknown Google share stays null, which is not 0.
- The project's [access level](https://developers.google.com/google-ads/api/docs/api-policy/access-levels) limits the calls per day. Explorer allows 2,880, and an update uses five.
- v25 works until August 2027 ([dates](https://developers.google.com/google-ads/api/docs/sunset-dates)).

## Limits and days

| What | Value | Where |
|------|-------|-------|
| Posts and ads | 90 days with today | `growthDates.js` |
| New followers | 30 days until yesterday | `growthDates.js` |
| Pages, age, gender and placement without a period | 90 days until yesterday | `growthDates.js` |
| One request | 60 seconds | `callMeta.js`, `callGoogle.js` |
| A day | starts at midnight in India | `growthDates.js` |

Nothing waits and tries again when Meta or Google has had too many calls: the update stops with their message, and the old numbers stay. Their limits: [Meta Ads](https://developers.facebook.com/documentation/ads-commerce/marketing-api/overview/rate-limiting), [Instagram and Pages](https://developers.facebook.com/docs/graph-api/overview/rate-limiting), [Google Ads](https://developers.google.com/google-ads/api/docs/best-practices/quotas).

## The keys

- An admin saves them through `organisationKeysController`. It checks their form only and does not ask Meta or Google.
- Of the Google file, only `client_email` and `private_key` are kept. An address in the file could lead anywhere, so none is used.
- `readKey.js` reads and decrypts the key for each load, with the caller's own login. So a replaced key is used at once, and there is no shared key behind it.
- How they are protected: [SECURITY](./SECURITY.md#keys-of-an-organisation).

## Errors

- `providerError(text)` is an error whose text may be shown. `toErrorAnswer` sends it. Any other error becomes "Something went wrong. Please try again." and is only logged.
- `metaErrors.js` turns clear cases of Meta into a text that says what to do. The first match wins. Anything else keeps Meta's own message.

| Meta's code | Meaning |
|-------------|---------|
| 190 | the key is wrong or expired, or a Page's token is needed |
| 10 | the account is not assigned to the system user |
| 200 | a permission or the assignment is missing |
| 803 | the ID does not exist, or the key can't see it |

- Google: a sign-in answered with 400 or 401 means a bad key. Errors of a query keep Google's own message.
- "Something went wrong", and the log names `ORGANISATION_KEYS_SECRET`: set it on [Render](./DEPLOY.md#the-server). "The Meta key can't be read" for every organisation means that it was changed.

What the user sees and does: [the guide](./CONNECT_META_AND_GOOGLE.md#when-it-fails).

## Test it

`bun run test` in `server/`. `test/fakeProviders.js` stands in for Supabase, Meta, Google and Gemini, with made-up keys, so no test reaches the real ones.

| Tests | Cover |
|-------|-------|
| `growthConnect`, `growthSync` | connecting, updating, cancelling, two at once |
| `growthKeys`, `organisationKeys`, `secretText` | the keys, and that organisations never mix |
| `growthLiveNumbers` | Pages, age, gender and placement |
| `growthDates`, `growthNumbers`, `growthInstagram`, `growthAccounts` | days, sums, lists, who sees what |
| `instagramRows`, `facebookRows`, `googleAdRows`, `adBreakdown` | from their answers to our rows |

The client's part is in `client/test/growth/`.

By hand, with a real key: connect an account, compare a few days with Meta Ads Manager, Google Ads or the insights of Instagram, click "Update numbers", and cancel one halfway. The old numbers must stay.
