# Growth integrations (Meta + Google Ads)

Agency credentials once (Edge Function secrets) → client assets linked → connect in **Manage Accounts** with that client’s Account / Customer ID.

Growth sync runs in the **browser (TypeScript)**. Every Meta and Google call goes through the `growth-proxy` Edge Function, which adds the agency tokens; the browser and the database never hold them. Team users except sales can reach any account; a client only their own. Report email is off ([MEMORY.md](./MEMORY.md#removed-php-features-2026-12-08)).

---

## How Digi Carotene uses Meta (terms)

| Term | Meaning |
|------|---------|
| **Facebook account** | Personal login |
| **Meta Business Suite** | Dashboard UI |
| **Business Portfolio** | Container for Pages, Instagram, ad accounts |
| **Page / Instagram / Ad account** | Brand assets inside a portfolio |

**Agency model:** Digi Carotene owns one portfolio, one Meta app, one **system user**, one long-lived token. Clients keep their own Meta login and grant **partner access**; Digi Carotene assigns those assets to the system user. Do **not** create a new app/token per client.

---

## Meta — agency setup (once)

1. **Business Portfolio** at [business.facebook.com](https://business.facebook.com) — Digi Carotene’s own Page / IG / ad account as needed.
2. **Meta App** at [developers.facebook.com](https://developers.facebook.com) with use cases: Marketing API (ads), Page management, Instagram messaging/content.
3. **System User** in the portfolio — connect the app; assign assets with **full control**.
4. Generate a **long-lived token** (Pages + Instagram + Ads scopes). Store it as the `META_SYSTEM_USER_TOKEN` Edge Function secret ([DEPLOY.md](./DEPLOY.md#growth-proxy)).

| Asset | Token the proxy uses |
|-------|----------------------|
| Ad account / Instagram | System user long-lived token |
| Facebook Page | **Page access token**, exchanged by the proxy on each call via `GET /{page-id}?fields=access_token` |

Page Insights reject the raw system-user token (`#190`); full Page control on the system user is still required so the exchange works.

---

## Meta — new client

1. Create the client in Digi Carotene ([Clients](https://digicarotene.in/team-portal/clients-management)).
2. Client shares Page / Instagram / Ad Account into Digi Carotene’s portfolio (**partner access**); accept in Business Manager.
3. Assign those shared assets to Digi Carotene’s **system user** (full control).
4. [Manage Accounts](https://digicarotene.in/team-portal/growth-and-analytics/manage-accounts): pick Client → Account ID + name → connect organic and/or Meta ads. No token is pasted.

**Flow:** Add client → partner access → assign to system user → connect.

Meta `(#10) Application does not have permission` almost always means the asset is **not assigned** to the system user (or partner access was skipped). Regenerating the same token does not fix it. Confirm in Graph API Explorer: `GET /{account-id}?fields=id,name` with the system user token.

---

## Google Ads — agency setup (once)

| Piece | Why |
|-------|-----|
| **MCC (Manager account)** | Manage many client accounts; required for a developer token |
| **Developer token** | `developer-token` header ([API Center](https://ads.google.com/aw/apicenter)) |
| **OAuth client ID + secret** | Google Cloud OAuth 2.0 |
| **Refresh token** | Scope `https://www.googleapis.com/auth/adwords` |
| **Manager ID** | MCC customer id (digits; stored as `manager_id`, sent as `login-customer-id`) |

1. Create / open Digi Carotene **Manager account** in [Google Ads](https://ads.google.com); note Manager Customer ID.
2. Apply for a **developer token** (test → Basic/Standard for production).
3. Google Cloud → OAuth client → refresh token with `adwords` scope.
4. Store the developer token, client ID, client secret and refresh token as Edge Function secrets ([DEPLOY.md](./DEPLOY.md#growth-proxy)). The Manager ID is entered per account in Manage Accounts.

Official: [auth](https://developers.google.com/google-ads/api/rest/auth) · [dev token](https://developers.google.com/google-ads/api/docs/get-started/dev-token) · [call structure](https://developers.google.com/google-ads/api/docs/concepts/call-structure).

---

## Google Ads — new client

1. Create the client in Digi Carotene.
2. Link the client’s Google Ads account under Digi Carotene’s MCC (invite / link request); confirm it appears with API-capable access.
3. Manage Accounts → **Connect Ad Account** → platform **Google**:
   - Client, ad account name, **Customer ID** (10-digit)
   - Digi Carotene **Manager ID**
   - Currency (default INR; API may return account currency)

On connect, the proxy refreshes OAuth, calls Google with `developer-token` + `login-customer-id`, verifies the customer, then the browser backfills.

**Flow:** Add client → MCC link → connect with the client Customer ID and Manager ID.

---

## Data sync (Meta + Google)

Connect and **Refetch data** pull live metrics into Supabase from the browser, through the proxy. Editing an account only saves its fields; use Refetch to sync. Dashboards read **cached** rows — not full history on every page load. There is **no** Growth midnight cron.

| Source | Window | Notes |
|--------|--------|--------|
| Instagram posts | **90** days through **today** | Lifetime post insights |
| Instagram followers | **30** days | Meta `follower_count` API cap |
| Meta / Google ads daily | **90** days through **today** | Chunked ≤28 days per Meta insights call |

**Refetch UX:** stale banner on Dashboard / Content Performance / Campaign Analytics (and campaign detail) → **Refetch data** → non-dismissible progress modal (Cancel only). `last_synced_at` stamps only after a **full** success; cancel/failure keeps the previous stamp.

### Code map

All Growth data access lives in `src/services/growth/` (one level, no barrels). Files are named by job:

| Job | Files |
|-----|-------|
| Proxy | `supabase/functions/growth-proxy` (Edge Function); browser side `growthProxyService` |
| Meta Graph HTTP | `metaService.ts` (`graphGet`, `graphGetAll` through the proxy; `asPage` for Page calls; shared insight parsing), then `metaAccountService`, `metaFacebookService`, `metaAdInsightsService`, `metaAdBreakdownService`, `metaAdMastersService`, `metaInstagramBackfillService`, `metaInstagramBackfillInsightsService` |
| Google Ads REST | `googleAdsService.ts` (ids), `googleAdsSearchService` (GAQL paging through the proxy), `googleAdsCustomerService` (connect check), `googleAdAccountCredsService` |
| Backfill runners | Organic IG `instagramBackfillService` (+ `instagramFollowerBackfillService`), Meta ads `adBackfillService` (`runAdBackfill`), Google ads `googleAdBackfillService` (`runGoogleAdBackfill`, queries in `googleAdBackfillQueries`). Both ad runners save through `adBackfillSaveService` (`saveAdBackfillRows`). |
| Row mappers (pure) | `metaAdInsightMappers`, `metaAdChunkMappers`, `metaAdMasterMappers`, `googleAds*Mappers`, `instagramBackfillMappers`, and one `<x>Mappers.ts` per stored table (`adCampaignMetricMappers`, `adMetricMappers`, `adsetMetricMappers`, `adMappers`, `adsetMappers`, `pastPostMappers`) |
| Accounts | Reads `growthAccountsService`; connect / update split by kind (`organicAccount*Service`, `adAccount*Service`, `googleAdAccount*Service`); shared `growthAccountMappers`, `growthAccountLookupService`, `growthAccountSaveService` |
| Learning | `campaignLearningService` / `adsetLearningService` (KPI config), `*BenchmarkService` (reads), `*BenchmarkMutationsService` (save / approve / reject / dismiss); shared `learningMappers`, `learningRows`, `learningDaterange`, `benchmarkColumns` |
| Reports | `customReportDocumentService` (+ `customReportOrganicService`, `customReportAdService`) |

Windows: `constants/shared/metaConfig.ts`. Date ranges and chunking: `features/growth-and-analytics/utils/meta/metaSyncRanges.ts`, `metaInsightChunks.ts`.

Google maps **ad group → ad set** and **ad → ad** so Campaign Analytics stays shared. Reach/frequency are Meta-oriented; Google stores impressions as reach and `0` frequency until a Google-specific UI lands. Age/gender/placement breakdowns remain **Meta-only**.

Google sync follows the campaign-type matrix (`constants/campaigns/googleCampaignTypeMatrix.ts`, KPI groups in `googleCampaignKpiDefs*.ts` and `googleCampaignTypeKpis*.ts`): universal metrics, then type-specific follow-ups (Search IS, Video views, PMax asset groups, etc.). V1 browser backfill focuses on campaign / adset / ad daily metrics.

---

## Campaign Learning benchmarks

- Stored per **ad account + campaign** (`campaign_benchmarks.ad_account_id` + `campaign_id`) — each connected ad account has its own benchmarks, not one global set.
- Modes: Auto (from that campaign’s history), Manual, Client target.
- Gap status vs target: On track (≥ −10%), Below (−10% to −25%), Off track (&lt; −25%).
- **Frequency** uses an **ideal min–max band** (`frequency_min` / `frequency_max` in `values` jsonb). Inside the band = on track; distance outside uses the same gap thresholds. Other KPIs stay single-target.


## Ad set Learning benchmarks

- Parallel tables: `adset_kpi_config` / `adset_benchmarks`, keyed by **ad account + adset_id** (same shape as campaign Learning).
- `campaign_id` is denormalized for navigation only — not a polymorphic entity type.
- Reuses campaign Learning UI utils (`buildCampaignLearningView`, gap, auto-benchmark, cards/chart/drawer).
- Metrics adapted from thinner `growth_ad_adset_daily_metrics` (Google-only KPI columns are null/0 until metric parity).

## Where else

- Manage Accounts UI: `features/growth-and-analytics`. Selected account: URL `account` / `adAccount` plus session storage.
- Tables `growth_organic_*`, `growth_ad_*`: [DATABASE.md](./DATABASE.md).
