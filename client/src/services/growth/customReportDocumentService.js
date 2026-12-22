import { formatCustomReportPeriodLabel } from "@/utils/growth/reports/customReportPeriod";
import {
  adAccountKindLabel,
  organicPlatformLabel,
} from "@/utils/growth/shared/platformConfig";
import { buildAdSection } from "@/services/growth/customReportAdService";
import { buildOrganicSection } from "@/services/growth/customReportOrganicService";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import { BRAND } from "@/constants/shared/brand";

export async function listCustomReportAccounts(kind) {
  if (kind === "organic") {
    const accounts = await fetchOrganicAccounts();
    return accounts.map((account) => ({
      id: account.id,
      label: account.account_name,
      caption: organicPlatformLabel(account.platform),
      platform: account.platform,
    }));
  }

  const accounts = await fetchAdAccounts();
  return accounts.map((account) => ({
    id: account.id,
    label: account.account_name,
    caption: `${adAccountKindLabel(account.platform)} · ${account.client_name}`,
    platform: account.platform,
  }));
}

export async function buildCustomReportDocument(input) {
  const sections = [];

  if (input.kind === "organic") {
    const accounts = await fetchOrganicAccounts();
    const selected = accounts.filter((account) =>
      input.accountIds.includes(account.id),
    );
    for (const account of selected) {
      sections.push(await buildOrganicSection(account, input.from, input.to));
    }
  } else {
    const accounts = await fetchAdAccounts();
    const selected = accounts.filter((account) =>
      input.accountIds.includes(account.id),
    );
    for (const account of selected) {
      sections.push(await buildAdSection(account, input.from, input.to));
    }
  }

  return {
    title: `${BRAND.name} Growth Report`,
    generatedAtLabel: new Date().toLocaleString(),
    periodLabel: formatCustomReportPeriodLabel(input.from, input.to),
    sections,
  };
}
