import { buildCampaignRows } from "@/utils/growth/campaigns/campaignMetrics";
import { buildCampaignStatCards } from "@/utils/growth/campaigns/campaignStatCards";
import { toPdfText } from "@/utils/analytics-reports/client-report/pdfText";
import { firstLoadedDay, getOldDataNotes } from "@/utils/analytics-reports/client-report/reportNotes";
import { formatReportDay } from "@/utils/analytics-reports/client-report/reportPeriod";
import {
  formatCompact,
  formatCpm,
  formatCurrency,
  formatFrequency,
  formatNumber,
  formatPercent,
} from "@/utils/growth/shared/formatters";

// Shown only when there are some, because most ad accounts have none of them
const LOCAL_ACTIONS = [
  ["Video views", "video_views"],
  ["Shop visits", "local_shop_visits"],
  ["Website visits", "local_website_visits"],
  ["Direction views", "local_direction_views"],
  ["Calls", "local_calls"],
  ["Orders", "local_orders"],
  ["Menu views", "local_menu_views"],
  ["Other local actions", "local_other_actions"],
];

function buildAdNotes(account, rows, { from, to }) {
  const firstDay = firstLoadedDay(account);
  const notes = getOldDataNotes(account, to, "Ads");
  const mayMissDays = firstDay !== null && from < firstDay;
  if (rows.length > 0) {
    if (mayMissDays && rows[0].metric_date > from) notes.push({ text: `Numbers from ${formatReportDay(rows[0].metric_date)}.` });
    return notes;
  }
  if (!firstDay) return [{ text: "No numbers are loaded yet.", hint: 'Choose "Update numbers" on the Ads page.' }];
  if (mayMissDays) return [...notes, { text: "No numbers are stored for this period.", hint: "An update loads the last 90 days." }];
  return notes.length > 0 ? notes : [{ text: "No ads ran in this period." }];
}

function buildAdStats(account, rows, currency) {
  const isGoogle = account.platform === "google_ads";
  const sum = (field) => rows.reduce((total, row) => total + row[field], 0);
  const [spend, impressions, clicks, reach, conversionValue] =
    ["spend", "impressions", "clicks", "reach", "conversion_value"].map(sum);
  // Nothing can be divided by 0, and Google gives no reach
  const stat = (label, isKnown, format) => (isKnown ? [{ label, value: format() }] : []);

  return [
    // The main numbers are those of the Ads page
    ...buildCampaignStatCards(rows, currency, account.platform).map(({ label, value }) => ({ label, value })),
    ...stat("Reach", reach > 0, () => formatCompact(reach)),
    ...stat("CTR", impressions > 0, () => formatPercent((clicks / impressions) * 100)),
    ...stat("Cost per click", !isGoogle && clicks > 0, () => formatCpm(spend / clicks, currency)),
    ...stat("Cost per 1,000 impressions", impressions > 0, () => formatCpm((spend / impressions) * 1000, currency)),
    ...stat("Frequency", reach > 0, () => formatFrequency(impressions / reach)),
    ...stat("Conversion value", conversionValue > 0, () => formatCurrency(conversionValue, currency)),
    ...LOCAL_ACTIONS.flatMap(([label, field]) => stat(label, sum(field) > 0, () => formatCompact(sum(field)))),
  ];
}

// All campaigns, the highest spend first
function buildCampaignsTable(account, rows, currency) {
  const isGoogle = account.platform === "google_ads";
  const costPerClick = ({ spend, clicks }) => (clicks > 0 ? formatCpm(spend / clicks, currency) : "—");
  const campaigns = buildCampaignRows(rows).sort((a, b) => b.spend - a.spend);

  return {
    title: campaigns.length === 1 ? "The campaign" : `All ${campaigns.length} campaigns`,
    nameColumn: "Campaign",
    columns: ["Spend", "Impressions", "Clicks", "CTR", isGoogle ? "Cost per click" : "Conversions"],
    rows: campaigns.map((campaign) => ({
      id: campaign.id,
      name: toPdfText(campaign.name) || "Campaign",
      detail: null,
      values: [
        formatCurrency(campaign.spend, currency),
        formatCompact(campaign.impressions),
        formatCompact(campaign.clicks),
        campaign.impressions > 0 ? formatPercent(campaign.ctr) : "—",
        isGoogle ? costPerClick(campaign) : formatNumber(campaign.conversions),
      ],
    })),
  };
}

// The part of the report about one ad account. `rows` are the days of its campaigns, as on the Ads page
export function buildAdSection(account, rows, range) {
  const currency = account.currency_code || "INR";
  const hasNumbers = rows.length > 0;

  return {
    account,
    stats: hasNumbers ? buildAdStats(account, rows, currency) : [],
    table: hasNumbers ? buildCampaignsTable(account, rows, currency) : null,
    notes: buildAdNotes(account, rows, range),
  };
}
