# Connected accounts

How Instagram, Facebook Pages, Meta Ads and Google Ads get into Social media and Ads. What the pages show: [PRD](./PRD.md#social-media-and-ads).

Meta and Google each know an organisation by **one key**, which reaches all its clients. Clients give no password.

| Platform | IDs in the form | Key | Numbers |
|----------|-----------------|-----|---------|
| Instagram | Account ID, such as `17841400000000001` | Meta | stored: posts of 90 days, followers of 30 days (Meta keeps no more) |
| Facebook Page | Page ID | Meta | never stored, always live from Meta |
| Meta Ads | Ad account ID, such as `act_1234567890` | Meta | stored: 90 days |
| Google Ads | Customer ID of the client, Manager ID of the agency | Google Ads | stored: 90 days |

Numbers by age, gender and placement are also live and never stored.

## The keys

An admin enters them once in **Settings → Organisation → Keys**. Each organisation has its own, and there is no shared key behind them.

- **Meta key:** the token of the [system user](#set-up-meta-once).
- **Google Ads key:** the whole JSON key file of the [service account](#set-up-google-ads-once), pasted as it is. Only its email address and private key are stored.
- "Saved" or "Not set" is all that anyone sees afterwards. A new key replaces the old one. Without a key the stored numbers stay, but nothing new loads.
- How they are protected: [SECURITY](./SECURITY.md#keys-of-an-organisation).

## Connect a client

1. Add the client in the app.
2. Give the agency access:
   - **Meta:** the client gives the agency's Business Portfolio **partner access** to the Page, Instagram and ad account. Then assign them to the **system user** with full control.
   - **Google:** in the agency's manager account, Accounts → + → Link existing account, with the Customer ID. The client accepts the request.
3. Settings → Connected accounts → Connect account. Choose "Instagram or Facebook" or "Meta or Google ads", and fill in the IDs.

The numbers load at once. Later, "Update numbers" loads them again; nothing updates by itself.

## Set up Meta, once

For each organisation: one Business Portfolio, one Meta app (Marketing API, Page management, Instagram), one system user with full control, and one long-lived token of that user. This token is the Meta key. Never create an app or a token per client.

## Set up Google Ads, once

For each organisation. The server signs in as a [service account](https://developers.google.com/google-ads/api/docs/oauth/service-accounts): a login for a server, with no person, password or passkey. A developer token is not needed, Google retired it in September 2026.

1. In a Google Cloud project, enable the [Google Ads API](https://console.cloud.google.com/apis/library/googleads.googleapis.com) with the access level Explorer or higher. "Test" can't open real accounts.
2. Make a service account without roles in that project. In the manager account, add it as a user with **Read only** access (Admin → Access and security).
3. Its key: Google Cloud → Service accounts → the account → Keys → Add key → JSON. Paste the whole file as the Google Ads key, then delete it.

Digi Carotene has both already: the project "Digi Carotene Google Ads" with the service account `digi-carotene-app`.

To replace the key, add a new one, save it in Settings → Organisation, check "Update numbers", and only then delete the old one in Google Cloud.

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
| "Add your Meta key in Settings → Organisation first.", or the same with "Google Ads" | An admin enters the [key](#the-keys) |
| "This is not a Meta access token. Paste the whole token of your system user." | Copy the whole token again, without spaces or line breaks |
| "This is a Google key. Paste it as the Google Ads key." | The JSON file is in the Meta field. Paste it in the Google Ads field |
| "This is not a complete JSON key file. Paste the whole file from Google Cloud." | Copy everything in the file, from the first `{` to the last `}` |
| "This key is in base64. Paste the JSON key file from Google Cloud instead." | Paste the text of the file itself, not an encoded copy |
| "This JSON file is not a service account key. Create a JSON key for your service account in Google Cloud." | It is another file of Google, such as an OAuth client. Make the [right one](#set-up-google-ads-once) |
| "The Meta key can't be read. Replace it in Settings → Organisation.", or the same with "Google Ads" | `ORGANISATION_KEYS_SECRET` of the server was changed. Enter the key again |
| "Something went wrong" while saving a key or loading numbers, and the log names `ORGANISATION_KEYS_SECRET` | Set it on [Render](./DEPLOY.md#the-server) |
| "The Meta key is wrong or expired. Replace it in Settings → Organisation." (`#190`) | Create a new token of the system user and enter it |
| "Google does not accept the Google Ads key. Replace it in Settings → Organisation." | Make a new key of the service account and enter it |
| Google: "The caller does not have permission" | Link the client's account to the manager account, and check both IDs |
| "Your agency’s key cannot access this Meta account." (`#10`) | Partner access or the system user is missing. A new key does not fix it |
| "Could not get a Page token." | Assign the Page to the system user |
| "Load numbers" next to a new account | It is saved, but its numbers failed to load. Click it |

An error for the whole account stops the update. Only a number that Meta does not have for one post counts as 0.
