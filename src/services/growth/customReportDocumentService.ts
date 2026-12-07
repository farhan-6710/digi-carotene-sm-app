import { type CustomReportKind } from "@/features/growth-and-analytics/constants/reports/customReport";
import type {
  CustomReportAccountOption,
  CustomReportAccountSection,
  CustomReportDocumentData,
} from "@/features/growth-and-analytics/types/customReport";
import { formatCustomReportPeriodLabel } from "@/features/growth-and-analytics/utils/reports/customReportPeriod";
import {
  adAccountKindLabel,
  organicPlatformLabel,
} from "@/features/growth-and-analytics/utils/shared/platformConfig";
import { buildAdSection } from "@/services/growth/customReportAdService";
import { buildOrganicSection } from "@/services/growth/customReportOrganicService";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import { BRAND } from "@/shared/constants/brand";

export async function listCustomReportAccounts(
  kind: CustomReportKind,
): Promise<CustomReportAccountOption[]> {
  if (kind === "organic") {
    const accounts = await fetchOrganicAccounts();
    return accounts.map((account) => ({
      id: account.id,
      label: account.accountName,
      caption: organicPlatformLabel(account.platform),
      platform: account.platform,
    }));
  }

  const accounts = await fetchAdAccounts();
  return accounts.map((account) => ({
    id: account.id,
    label: account.accountName,
    caption: `${adAccountKindLabel(account.platform)} · ${account.clientName}`,
    platform: account.platform,
  }));
}

export async function buildCustomReportDocument(input: {
  kind: CustomReportKind;
  accountIds: string[];
  from: string;
  to: string;
}): Promise<CustomReportDocumentData> {
  const sections: CustomReportAccountSection[] = [];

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
