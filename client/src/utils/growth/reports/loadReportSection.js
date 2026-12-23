import { fetchCampaigns } from "@/services/growth/adNumbersService";
import {
  fetchInstagramFollowers,
  fetchInstagramPosts,
  fetchInstagramProfiles,
} from "@/services/growth/instagramService";
import { buildAdSection } from "@/utils/growth/reports/adReportSection";
import { buildFollowersSection, buildInstagramSection } from "@/utils/growth/reports/organicReportSection";

async function loadInstagramSection(account, range) {
  const profiles = await fetchInstagramProfiles();
  const profile = profiles.find((one) => one.organic_account_id === account.id);
  if (!profile) return buildFollowersSection(account);

  const [posts, followerDays] = await Promise.all([
    fetchInstagramPosts(profile.id, range),
    fetchInstagramFollowers(profile.id, range),
  ]);
  return buildInstagramSection(account, profile, posts, followerDays, range);
}

// Load the numbers of one account and put them in the shape of the report: { account, stats, table, notes }.
// range: { from, to }, such as "2026-12-01"
export async function loadReportSection(account, range) {
  if (account.platform === "instagram") return loadInstagramSection(account, range);
  if (account.platform === "facebook") return buildFollowersSection(account);
  return buildAdSection(account, await fetchCampaigns(account.id, range), range);
}
