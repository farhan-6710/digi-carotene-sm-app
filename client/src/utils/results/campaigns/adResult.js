import { formatCompact, formatConversions, formatCpm, formatCurrency, formatPercent } from "@/utils/results/shared/formatters";

// What a campaign, ad set or ad brought in the period, in one line: "11 conversions for ₹807"
export function getAdResultTitle({ dailyRows, spend, conversions, currency_code }) {
  if (dailyRows.length === 0) return "Nothing ran in this period";
  const money = formatCurrency(spend, currency_code);
  if (conversions === 0) return `No conversions yet for ${money}`;
  return `${formatConversions(conversions)} ${conversions === 1 ? "conversion" : "conversions"} for ${money}`;
}

// The numbers that explain that line, for RecordNumbers
export function getAdResultNumbers({ spend, impressions, clicks, conversions, currency_code }) {
  return [
    {
      label: "Cost per conversion",
      value: conversions > 0 ? formatCpm(spend / conversions, currency_code) : "—",
      hint: "a lead, sale or other result",
    },
    {
      label: "Click rate (CTR)",
      value: formatPercent(impressions > 0 ? (clicks / impressions) * 100 : 0),
      hint: `shown ${formatCompact(impressions)} times`,
    },
    {
      label: "Clicks",
      value: formatCompact(clicks),
      hint: clicks > 0 ? `${formatCpm(spend / clicks, currency_code)} for each click` : "no clicks yet",
    },
  ];
}
