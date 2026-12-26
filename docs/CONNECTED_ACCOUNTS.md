# Connected accounts

How Instagram, Facebook Pages, Meta Ads and Google Ads get into Social media and Ads. What the pages show: [PRD](./PRD.md#social-media-and-ads).

Meta and Google each know the agency by **one key**, which reaches every client. Clients give no password. The keys are only on the server: in `server/.env`, and live on Render.

| Platform | IDs in the form | Key | Numbers |
|----------|-----------------|-----|---------|
| Instagram | Account ID, such as `17841400000000001` | `META_SYSTEM_USER_TOKEN` | stored: posts of 90 days, followers of 30 days (Meta keeps no more) |
| Facebook Page | Page ID | `META_SYSTEM_USER_TOKEN` | never stored, always live from Meta |
| Meta Ads | Ad account ID, such as `act_1234567890` | `META_SYSTEM_USER_TOKEN` | stored: 90 days |
| Google Ads | Customer ID of the client, Manager ID of the agency | `GOOGLE_SERVICE_ACCOUNT_KEY` | stored: 90 days |

Numbers by age, gender and placement are also live and never stored.

## Connect a client

1. Add the client in the app.
2. Give the agency access:
   - **Meta:** the client gives the agency's Business Portfolio **partner access** to the Page, Instagram and ad account. Then assign them to the **system user** with full control.
   - **Google:** in the agency's manager account, Accounts → + → Link existing account, with the Customer ID. The client accepts the request.
3. Settings → Connected accounts → Connect account. Choose "Instagram or Facebook" or "Meta or Google ads", and fill in the IDs.

The numbers load at once. Later, "Update numbers" loads them again; nothing updates by itself.

## Set up Meta, once

One Business Portfolio, one Meta app (Marketing API, Page management, Instagram), one system user with full control, and one long-lived token of that user. Store it as `META_SYSTEM_USER_TOKEN`. Never create an app or a token per client.

## Set up Google Ads, once

Done on 2026-12-26. The server signs in as a [service account](https://developers.google.com/google-ads/api/docs/oauth/service-accounts): a login for a server, with no person, password or passkey. A developer token is not needed, Google retired it in September 2026.

1. In the Google Cloud project "Digi Carotene Google Ads", the [Google Ads API](https://console.cloud.google.com/apis/library/googleads.googleapis.com) is enabled with the access level Explorer or higher. "Test" can't open real accounts.
2. The service account `digi-carotene-app` has no roles in that project. In the manager account it is a user with **Read only** access (Admin → Access and security).
3. Its key: Google Cloud → Service accounts → `digi-carotene-app` → Keys → Add key → JSON. Store the file as base64 on one line, then delete it. This copies that line:

   ```bash
   base64 -i key.json | tr -d '\n' | pbcopy
   ```

To replace the key, add a new one, store it, check "Update numbers", and only then delete the old one in Google Cloud.

## How the numbers load

- Everything is loaded before anything is saved. So when an update fails, or someone cancels, closes the tab or loses the connection, the old numbers stay. New rows are written over the old ones, then what is left over is deleted.
- The server answers in parts: one line of JSON per step, then a last line with `result` or `error`. An answer without a last line is an error. An empty line every 15 seconds keeps a quiet connection open.
- Which account is being loaded is kept in memory, so the server must run as one instance. A second update of the same account is refused until the first is done.
- `freshToken()` renews a login with less than 15 minutes left before a load, so it stays valid until the save.
- Google ad groups and ads are stored as ad sets and ads, so both platforms share the screens. Google has no reach or frequency. An unknown Google share stays null, which is not 0.
- Meta gives the numbers of a Page only to the Page's own token, so `facebookPage.js` first asks for that one.

## When it fails

| You see | Do this |
|---------|---------|
| "is not set up on the server yet" | The key that it names is missing on Render |
| "The Google Ads key on the server is not valid" | Copy the key again, as base64 on one line |
| Google: "The caller does not have permission" | Link the client's account to the manager account, and check both IDs |
| Meta: "token cannot access this Meta account" (`#10`) | Partner access or the system user is missing. A new token does not fix it |
| Meta: "access token expired" (`#190`) | Create a new token of the system user and store it |
| "Load numbers" next to a new account | It is saved, but its numbers failed to load. Click it |

An error for the whole account stops the update. Only a number that Meta does not have for one post counts as 0.
