# Connect Meta and Google

How the results of Instagram, Facebook, Meta Ads and Google Ads get into the app.

- **For the admin of an agency:** steps 1 to 5, [the keys](#look-after-the-keys) and [when it fails](#when-it-fails). Follow them from top to bottom, on a computer.
- **For developers:** [how it is built](#how-it-is-built).

Meta and Google rename their menus now and then. If a name is different, open the official page linked at that step.

## How it fits together

- Your agency has **one Meta key** (Instagram, Facebook Pages, Meta Ads) and **one Google Ads key**. Each reaches all your clients. You can set up only one of them.
- Your clients never give you a password. They give your agency access to their accounts, and can take it back.

| Do this | How often |
|---------|-----------|
| Steps 1 to 3: make the two keys and save them | once |
| Steps 4 and 5: get access to the client's accounts, and connect them | for each client |

### What you need before you start

- You are an **admin** in the app.
- **For Meta:** a business portfolio of your agency in which you have full control ([create one](https://www.facebook.com/business/help/1710077379203657)), with two-factor authentication on.
- **For Google:** a Google Ads manager account of your agency in which you are an admin ([create one](https://support.google.com/google-ads/answer/7459399)), and a Google account that may create projects in Google Cloud.
- Each client is added in the app.

## 1. Make the Meta key

### Create the app

Meta needs an app for a key. Nobody installs it, and one is enough for all clients.

1. Open [Create an app](https://developers.facebook.com/apps/creation/). The first time, Meta asks you to register as a developer.
2. Enter a name, such as "Example Agency Results", and your email address.
3. Choose the use cases. You need these three:
   - "Measure ad performance data with Marketing API"
   - "Manage everything on your Page"
   - "Manage messaging and content on Instagram"
4. Choose the business portfolio of your agency. The app and the system user must be in the same one.
5. Finish, and click **Go to dashboard**.
6. Click **Use cases** and open each one. Add the permissions of the [table below](#create-the-key) that are not there yet. For Instagram, choose **API setup with Facebook Login**.

Official pages: [create an app](https://developers.facebook.com/documentation/development/create-an-app), [ads](https://developers.facebook.com/documentation/development/create-an-app/marketing-api-use-cases), [Pages](https://developers.facebook.com/documentation/development/create-an-app/pages-use-case) and [Instagram](https://developers.facebook.com/documentation/development/create-an-app/instagram-use-case) use cases, [add an app to your portfolio](https://www.facebook.com/business/help/2199735813629697).

**Start this early:** for ad accounts that your business does not own, Meta asks for [advanced access](https://developers.facebook.com/documentation/ads-commerce/marketing-api/get-started/authorization) to `ads_read`. Request it in the app dashboard. It needs an App Review and a verified business.

### Create the system user

A system user is a login for software. The key belongs to it, so it keeps working when someone leaves your agency.

1. Open **Settings** in [Meta Business Suite](https://business.facebook.com).
2. Click **Users → System users → Add new system user**.
3. Give it a name, such as "Results". If Meta asks for a role, choose **Employee**.
4. Assign your new app to it, with permission to manage the app.

Meta does not offer system users to every business. If you don't see them, contact Meta's support.

Official pages: [add a system user](https://www.facebook.com/business/help/503306463479099), [its token](https://developers.facebook.com/documentation/facebook-login/guides/access-tokens#systemusertokens).

### Create the key

1. Open the system user and click **Generate new token**.
2. Choose your app.
3. If Meta asks when the token expires, choose **Never**. Some businesses only get tokens for 60 days. Then make a new one [before it ends](#replace-a-key).
4. Tick these permissions, and no others:

   | Permission | Why the app needs it |
   |------------|----------------------|
   | `ads_read` | campaigns, ads and their results |
   | `instagram_basic` | the Instagram profile and its posts |
   | `instagram_manage_insights` | reach, views, saves, shares and new followers on Instagram |
   | `pages_show_list` | Meta requires it for the other Page permissions |
   | `pages_read_engagement` | the Page, its posts and followers |
   | `pages_read_user_content` | comments and reactions on posts of the Page |
   | `read_insights` | views and engagement of the Page |
   | `business_management` | accounts that are reached through a business portfolio |

5. Click **Generate token** and copy it. Meta shows it only once, so go to step 3 right away.

The app only reads. It never posts and never changes a campaign. Official page: [all permissions](https://developers.facebook.com/docs/permissions).

## 2. Make the Google Ads key

### Create the project

1. Create a project in [Google Cloud](https://console.cloud.google.com/projectcreate), such as "Example Agency Results". It costs nothing, and you don't need to add a payment method.
2. Open the [Google Ads API](https://console.cloud.google.com/apis/library/googleads.googleapis.com) in this project and click **Enable**.
3. A new project can only open test accounts. Open the [Google Ads API Overview](https://console.cloud.google.com/google/ads-apis/overview), expand **Upgrade access level**, choose **Explorer** and click **Apply for access**. Google mostly approves this by itself. Explorer is enough.

You don't need a developer token. Google [stopped using them](https://developers.google.com/google-ads/api/docs/api-policy/developer-token) in September 2026, and older guides still mention them.

Official pages: [the project](https://developers.google.com/google-ads/api/docs/oauth/cloud-project), [access levels](https://developers.google.com/google-ads/api/docs/api-policy/access-levels).

### Create the service account and its key

A service account is Google's login for software.

1. In Google Cloud, open [IAM & Admin → Service Accounts](https://console.cloud.google.com/iam-admin/serviceaccounts) and choose your project.
2. Click **Create service account**, enter a name, such as "results", and click **Done**. It needs no roles.
3. Note its email address. It looks like `results@example-agency-results.iam.gserviceaccount.com`.
4. Click the email address, then **Keys → Add key → Create new key**. Choose **JSON** and click **Create**.

The downloaded file is the Google Ads key. Google gives it only once.

If Google says that keys are not allowed, your organisation blocks them, as those created since May 2024 do. Ask the person who manages your Google Cloud organisation to [allow it for this project](https://docs.cloud.google.com/iam/docs/keys-create-delete#allow-creation).

### Let it read your manager account

1. Sign in to the **manager account** in Google Ads.
2. Click **Admin → Access and security**. On the **Users** tab, click **+**.
3. Enter the email address of the service account and choose the access level **Read only**.
4. Click **Add account**. A second admin may have to approve it.

Add it to the manager account only, not to each client. Official page: [service accounts](https://developers.google.com/google-ads/api/docs/oauth/service-accounts), [access levels of users](https://support.google.com/google-ads/answer/9978556).

## 3. Save the keys in the app

1. Open **Settings → Organisation** and find the card **Keys**.
2. **Meta key:** paste the whole token and click **Save**.
3. **Google Ads key:** open the JSON file in a text editor, copy everything from the first `{` to the last `}`, paste it and click **Save**.

Both now say "Saved". Nobody can see a key again, not even you. Then delete the JSON file from your computer.

Saving only checks that the key looks right. Whether Meta or Google accepts it shows when you connect the first account.

## 4. Get access to the accounts of a client

### Meta: Page, Instagram and ad account

First, the client needs:

- the Page, the Instagram account and the ad account in their own business portfolio ([add Instagram](https://www.facebook.com/business/help/620548115562686), [add a Page](https://www.facebook.com/business/help/720478807965744))
- a **professional** Instagram account (business or creator), [connected to the Page](https://www.facebook.com/business/help/898752960195806)

**The client does this:**

1. You send them the ID of your business portfolio. You find it in Meta Business Suite under **Settings → Business portfolio info** ([help](https://www.facebook.com/business/help/1181250022022158)).
2. They open **Settings → Partners → Add → Give a partner access to your assets** and enter your ID.
3. They choose the Page, the Instagram account and the ad account, with full control, and click **Assign assets**.

**Then you do this:**

1. Open **Settings → Users → System users** in your own portfolio and click your system user.
2. Assign the Page, the Instagram account and the ad account of the client to it, with full control.

Do not skip the second part. Access for your agency alone is not enough: the key only reaches what the system user has. You don't need a new key.

Official page: [give a partner access](https://www.facebook.com/business/help/1717412048538897).

### Google Ads

**You do this,** in your manager account:

1. Click the **Accounts** icon, then **Sub-account settings**.
2. Click **+ → Link existing account**.
3. Enter the customer ID of the client, and send the request.

**The client does this:** in their account, **Admin → Access and security → Managers → Accept**.

Official page: [link accounts](https://support.google.com/google-ads/answer/7459601).

## 5. Connect the accounts in the app

### Find the ID

| Account | ID | Where to find it |
|---------|----|------------------|
| Facebook Page | Page ID, such as `109250000000001` | On the Page: click its name under the cover photo, then **Transparency and privacy policy** ([help](https://www.facebook.com/help/1503421039731588)) |
| Instagram | Account ID, such as `17841400000000001`. Not the @name | [See below](#the-id-of-an-instagram-account) |
| Meta Ads | Ad account ID, such as `act_1234567890`. You can leave out `act_` | In Meta Ads Manager, in the menu with the account names at the top ([help](https://www.facebook.com/business/help/1492627900875762)) |
| Google Ads | Customer ID of the client, such as `123-456-7890` | At the top right in the client's account ([help](https://support.google.com/google-ads/answer/1704344)) |
| Google Ads | Manager ID: the customer ID of **your** manager account | At the top left in your manager account, next to its name |

#### The ID of an Instagram account

Meta gives this number for the Page that Instagram is connected to:

1. Open Meta's [Graph API Explorer](https://developers.facebook.com/tools/explorer).
2. Paste your Meta key in the field **Access Token**.
3. Enter this in the address field, with the ID of the client's Page: `109250000000001?fields=instagram_business_account`
4. Click **Submit**. Copy the `id` inside `instagram_business_account`.

If only the Page's own `id` comes back, Instagram is not connected to this Page, or your system user has no access to it. Official page: [get the Instagram account of a Page](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-facebook-login/get-started).

### Connect

1. Open **Settings → Connected accounts** and click **Connect account**.
2. Choose **Instagram or Facebook**, or **Meta or Google ads**.
3. Choose the platform and the client. Enter a name and the ID. Google Ads also needs the Manager ID.
4. Click **Connect account** and keep the tab open. It can take a few minutes.

The currency is always INR for now. Amounts of an ad account in another currency would show as rupees.

### What you see then

- The account is in the list, with "Updated just now". A Facebook Page says "Always up to date".
- The results are in **Social media** and **Ads**. The client sees their own in the client portal.

| Account | Numbers |
|---------|---------|
| Instagram | posts of the last 90 days, new followers of the last 30 days |
| Facebook Page | the last 90 days, always fresh |
| Meta Ads and Google Ads | the last 90 days |

Instagram and ads load again by themselves when someone who may connect accounts opens the account and its numbers are older than a day. For everyone else, also clients, only the button loads them. Keep the tab open until it is done. **Update numbers** loads them at any time. An account that nobody opens keeps its old numbers, and after 7 days the list says "Old numbers".

## Look after the keys

### Keep them safe

- Treat a key like a password. Never send it by email or chat, and don't keep a copy.
- Only an admin of your organisation can save, replace or remove a key.
- Never make a key for a single client. One key per platform is enough.

### Replace a key

Do this when a key expires, or when someone may have seen it. The numbers you have stay.

1. Make a new key: [Meta](#create-the-key), or [Google](#create-the-service-account-and-its-key) from point 4, with the same service account.
2. In **Settings → Organisation**, paste it and click **Replace**.
3. Click **Update numbers** on one account to check it.
4. **Google:** delete the old key in Google Cloud, under **Keys** of the service account. It stops working for good ([help](https://docs.cloud.google.com/iam/docs/keys-create-delete#deleting)).

A new Meta key does not end the old one. If someone may have seen it, first take all accounts away from the system user, so the old key reaches nothing. Then ask a developer to [end all tokens of this system user](https://developers.facebook.com/docs/business-management-apis/system-users/create-retrieve-update), make the new key, and assign the accounts again.

### When a client leaves

1. **App:** in **Settings → Connected accounts**, open the menu of the account and click **Remove**. This also deletes its stored numbers. You can connect it again, but then you only get the last 90 days.
2. **Meta:** the client removes your agency under **Settings → Partners** ([help](https://www.facebook.com/business/help/2222659621282858)).
3. **Google Ads:** you or the client [unlink the account](https://support.google.com/google-ads/answer/7456531) from your manager account.

The keys stay as they are, because your other clients need them.

## When it fails

### Saving a key

| You see | Do this |
|---------|---------|
| "This is not a Meta access token. Paste the whole token of your system user." | Copy the whole token again, without spaces or line breaks |
| "This is a Google key. Paste it as the Google Ads key." | You pasted the JSON file in the Meta field |
| "This is not a complete JSON key file. Paste the whole file from Google Cloud." | Copy everything, from the first `{` to the last `}` |
| "This key is in base64. Paste the JSON key file from Google Cloud instead." | Paste the text of the file itself, not an encoded copy |
| "This JSON file is not a service account key. Create a JSON key for your service account in Google Cloud." | It is another file from Google. Make the [right one](#create-the-service-account-and-its-key) |

### Meta

| You see | Why | Do this |
|---------|-----|---------|
| "Add your Meta key in Settings → Organisation first." | There is no key yet | [Save it](#3-save-the-keys-in-the-app) |
| "The Meta key can't be read. Replace it in Settings → Organisation." | The stored key is no longer usable | [Replace it](#replace-a-key) |
| "The Meta key is wrong or expired. Replace it in Settings → Organisation." | The token ended, or was not copied completely | [Replace it](#replace-a-key) |
| "Meta could not find this account id. Check the Account ID and try again." | The ID is wrong, or the system user can't see the account | Check the [ID](#find-the-id), then the [access](#meta-page-instagram-and-ad-account) |
| "Your agency’s key cannot access this Meta account." and more | The client's access or the system user is missing | Do both parts of the [access](#meta-page-instagram-and-ad-account). A new key does not help |
| "This Meta account id is not available with your agency’s key." and more | The same, or the ID is wrong | Check the ID and the access |
| "Missing Meta permissions." and more | The token lacks a permission, or your app lacks advanced access | Compare the [permissions](#create-the-key) and make a new key. Then check [advanced access](#create-the-app) |
| "Could not get a Page token." or "Facebook Page Insights need a Page Access Token." and more | The system user does not have the Page | Assign the Page to it, with full control |
| "Could not reach Meta. Try again in a moment." | Meta did not answer | Wait a few minutes |

### Google Ads

| You see | Why | Do this |
|---------|-----|---------|
| "Add your Google Ads key in Settings → Organisation first." | There is no key yet | [Save it](#3-save-the-keys-in-the-app) |
| "The Google Ads key can't be read. Replace it in Settings → Organisation." | The stored key is no longer usable | [Replace it](#replace-a-key) |
| "Google does not accept the Google Ads key. Replace it in Settings → Organisation." | The key was deleted in Google Cloud, or is damaged | [Replace it](#replace-a-key) |
| "The caller does not have permission" | The client's account is not linked, the service account is not a user of the manager account, or an ID is wrong | Check [the link](#google-ads), [the user](#let-it-read-your-manager-account) and both IDs |
| A message that the project is not approved for production accounts | The project still has the access level Test | [Apply for Explorer](#create-the-project) |
| "Google Ads returned no customer. Confirm the account is linked under your agency’s manager account." | The account is not linked | [Link it](#google-ads) |
| "Google sign-in failed. Try again in a moment." or "Could not reach Google. Try again in a moment." | Google did not answer | Wait a few minutes |

### Any account

| You see | Do this |
|---------|---------|
| "… is already connected." or "This ad account is already connected." | It is in the list already. Use **Update numbers** there |
| "This account is being refreshed right now. Try again in a few minutes." | Someone else is loading it. Wait |
| "The connection was lost before everything was loaded. Try again in a few minutes." | Click **Update numbers** again. The older numbers are still there |
| "The account is saved. Use "Update numbers" on its page to load them.", or "No numbers yet" in the list | The account is connected, but loading failed. Fix the reason in the message, then click **Load numbers** |
| "No client" in the list | Click **Choose client**. Until then, the client can't see the numbers |

Any other text comes from Meta or Google itself. Search for it in their help, or send it to our support with the name of the account. Never send a key.

## How it is built

For developers. The code is in `server/results/`, the addresses are under `/results`.

| Platform | Key | Stored | Always live |
|----------|-----|--------|-------------|
| Instagram | Meta | posts of 90 days, new followers of 30 days (Meta keeps no more) | |
| Facebook Page | Meta | name and followers, once, when it is connected | everything else |
| Meta Ads | Meta | campaigns, ad sets and ads per day, 90 days | age, gender and placement |
| Google Ads | Google Ads | the same as Meta Ads | |

### What happens on "Connect" and "Update numbers"

1. The client renews the login when it ends within 15 minutes, so that it lasts until the numbers are saved.
2. The server checks the values, and reads the key with the person's own login (`readKey.js`). A replaced key works at once.
3. Connect only: the server reads the account at Meta or Google, which proves that the key may use it, and saves the row.
4. `syncAccount.js` picks the sync of the platform. It loads **everything first**.
5. `saveRows.js` writes the new rows over the old ones, then deletes what is gone within the loaded days.

- A load that fails or is cancelled changes nothing. Once saving has started it is finished.
- Older days stay until the account is removed. There is no scheduled job.
- `useAutomaticUpdate` starts the same update when someone with `results.create` opens an account with numbers older than a day: once per account and browser tab, and not again after a failure. A failure shows only in the notice above the numbers.
- When a client updates their numbers, the time of the last update stays: only the team may change an account. So the numbers still count as old, and that is why nothing starts by itself for clients.
- The ids for Meta and Google come from our own row, never from an update request, because a key can read every client's account.
- Saving a key checks only its form. Of the Google file only `client_email` and `private_key` are kept. An address in the file could lead anywhere, so none is used.
- Removing an account removes its numbers. Deleting a client keeps the account, without a client.

### The answer in parts

A sync takes minutes, so `sendSteps` answers with `application/x-ndjson`, one line of JSON per step:

```
{"completed":1,"total":5,"label":"Loading campaigns and ads…"}
{"result":{…}}
```

- The last line is `result` or `error`. An answer without one is an error.
- An empty line every 15 seconds keeps the connection open. Closing the request stops the load, until saving starts.
- Which account is loading is kept in memory, and a second update of it is refused. So the server runs as **one instance**.

### Tables

| Table | Holds |
|-------|-------|
| `dc_organisation_keys` | the [encrypted keys](./SECURITY.md#keys-of-an-organisation) |
| `dc_growth_organic_accounts`, `dc_growth_ad_accounts` | connected accounts, their client, the last update |
| `dc_growth_organic_profiles`, `dc_growth_organic_posts`, `dc_growth_organic_daily_followers` | Instagram |
| `dc_growth_adsets`, `dc_growth_ads` | the current ad sets and ads |
| `dc_growth_campaign_daily_metrics`, `dc_growth_adset_daily_metrics`, `dc_growth_ad_daily_metrics` | numbers per day |

### Calls to Meta

`callMeta.js` makes every call. Never use `fetch` yourself: it keeps the key out of answers and logs, and follows pages only on Meta's own host. The versions stand at its top: **v18.0** for ads and Pages, **v24.0** for Instagram ([when they end](https://developers.facebook.com/documentation/development/graph-api/changelog)).

| Call | For | Permission |
|------|-----|------------|
| `/{id}?fields=username,name,followers_count`, `/{id}/media` | Instagram profile and posts | `instagram_basic` |
| `/{post}/insights`: `reach`, `views`, `saved`, `shares`, `reposts` | numbers of a post | `instagram_manage_insights` |
| `/{id}/insights`: `follower_count` per day | new followers | `instagram_manage_insights` |
| `/{id}?fields=access_token` | the Page's own token, never stored. Meta gives Page numbers only to it | the Page is assigned to the system user |
| `/{page}?fields=name,fan_count,followers_count` | name and followers of a Page | `pages_read_engagement` |
| `/{page}/insights`: `page_media_view`, `page_post_engagements`, `page_daily_follows_unique` | numbers of a Page per day | `read_insights`, `pages_read_engagement` |
| `/{page}/posts` | posts with shares, comments, reactions | `pages_read_engagement`, `pages_read_user_content` |
| `/act_{id}`, and its `/campaigns`, `/adsets`, `/ads`, `/insights` | ads. With `breakdowns`: age, gender, placement | `ads_read` |

- The Instagram calls also need `pages_read_engagement`, and `ads_read` or `business_management` when the access comes through a business portfolio.
- A call that needs another permission: add it to the [list for agencies](#create-the-key) too.
- Instagram views are stored as impressions, because newer posts have no impressions.
- Each number of a post is its own call, because one refused number would refuse them all. A refused one counts as 0. Errors about the whole load stop it.
- Meta gives no `follower_count` below 100 followers ([official](https://developers.facebook.com/documentation/instagram-platform/api-reference/instagram-user/insights)), and Page numbers only from 100 likes ([official](https://developers.facebook.com/docs/graph-api/reference/insights)).
- Meta refuses long periods, so 90 days of ads load in parts of 28 days.

### Calls to Google Ads

`callGoogle.js` makes every call.

1. **Sign in:** a note signed with the service account's key goes to `https://oauth2.googleapis.com/token`, scope `adwords`. The answer is used for one load only.
2. **Read:** `POST https://googleads.googleapis.com/v25/customers/{customer}/googleAds:search`, with the manager account in the header `login-customer-id`. No developer token.

- Ad groups are stored as ad sets, so both platforms share the screens.
- Google has no reach or frequency here: reach holds the impressions, and frequency is 0. There are no pictures or texts of ads.
- An unknown share stays null, which is not 0.
- Explorer allows [2,880 calls a day](https://developers.google.com/google-ads/api/docs/api-policy/access-levels), and an update runs five queries.
- v25 works until August 2027 ([dates](https://developers.google.com/google-ads/api/docs/sunset-dates)).

### Days, limits and errors

- Posts and ads: 90 days with today. Followers, Pages and breakdowns: without today. A day starts at midnight in India (`resultsDates.js`).
- One request may take 60 seconds. Nothing tries again after too many calls: the update stops, and the old numbers stay. Limits: [Meta Ads](https://developers.facebook.com/documentation/ads-commerce/marketing-api/overview/rate-limiting), [Instagram and Pages](https://developers.facebook.com/docs/graph-api/overview/rate-limiting), [Google Ads](https://developers.google.com/google-ads/api/docs/best-practices/quotas).
- `providerError(text)` is an error whose text people may read. Any other becomes "Something went wrong. Please try again." and is only logged.
- `metaErrors.js` turns clear cases into a text that says what to do; the first match wins. Codes: 190 bad key, 10 not assigned to the system user, 200 permission missing, 803 unknown id. Anything else keeps Meta's own message.
- Google: 400 or 401 at sign-in means a bad key. Errors of a query keep Google's own message.
- "Something went wrong", and the log names `ORGANISATION_KEYS_SECRET`: set it on [Render](./DEPLOY.md#the-secret-for-organisation-keys). "The Meta key can't be read" for every organisation: it was changed.

### Test it

- `bun run test` in `server/`. `fakeProviders.js` stands in for Meta and Google, so no test reaches the real ones.
- By hand: connect an account, compare a few days with Meta Ads Manager, Google Ads or Instagram, click "Update numbers", and cancel one halfway. The old numbers must stay.
