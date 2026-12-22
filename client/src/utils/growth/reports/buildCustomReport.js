import { BRAND } from "@/constants/shared/brand";
import { fetchCampaigns } from "@/services/growth/adNumbersService";
import { fetchAdAccounts, fetchOrganicAccounts } from "@/services/growth/growthAccountsService";
import {
  fetchInstagramFollowers,
  fetchInstagramPosts,
  fetchInstagramProfiles,
} from "@/services/growth/instagramService";
import { buildAdSection } from "@/utils/growth/reports/adReportSection";
import { formatCustomReportPeriodLabel } from "@/utils/growth/reports/customReportPeriod";
import { buildFollowersSection, buildInstagramSection } from "@/utils/growth/reports/organicReportSection";

// Find the chosen accounts in the newest list. A report never leaves one out without saying so
function findAccounts(accounts, accountIds) {
  const chosen = accounts.filter((account) => accountIds.includes(account.id));
  if (chosen.length < accountIds.length) {
    throw new Error("A selected account is no longer available. Reload the page and pick the accounts again.");
  }
  return chosen;
}

async function loadOrganicSection(account, profiles, range) {
  const profile = profiles.find((one) => one.organic_account_id === account.id);
  if (account.platform === "facebook" || !profile) return buildFollowersSection(account);

  const [posts, followerDays] = await Promise.all([
    fetchInstagramPosts(profile.id, range),
    fetchInstagramFollowers(profile.id, range),
  ]);
  return buildInstagramSection(account, profile, posts, followerDays);
}

// Load the numbers of the chosen accounts, one account after another, and put them in the shape of the PDF.
// When one account fails, the whole report fails
export async function buildCustomReport({ kind, accountIds, from, to }) {
  const range = { from, to };
  const sections = [];

  if (kind === "organic") {
    const [accounts, profiles] = await Promise.all([fetchOrganicAccounts(), fetchInstagramProfiles()]);
    for (const account of findAccounts(accounts, accountIds)) {
      sections.push(await loadOrganicSection(account, profiles, range));
    }
  } else {
    for (const account of findAccounts(await fetchAdAccounts(), accountIds)) {
      sections.push(buildAdSection(account, await fetchCampaigns(account.id, range)));
    }
  }

  return {
    title: `${BRAND.name} Growth Report`,
    generatedAtLabel: new Date().toLocaleString(),
    periodLabel: formatCustomReportPeriodLabel(from, to),
    sections,
  };
}
