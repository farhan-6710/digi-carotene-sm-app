import { describe, expect, test } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const ID = "6f1c1d5e-0000-4000-8000-0000000000e1";
const CLIENT = "6f1c1d5e-0000-4000-8000-0000000000c1";
const token = await makeToken();

const TEAM_LOGIN = { team_member_id: ID, team_members: memberWith(ID, "Manager") };
const CLIENT_LOGIN = { client_id: CLIENT, team_member_id: null, team_members: null };

// Each address with a row of its table: what the client portal shows, and what only the team gets
const PROJECT = { id: ID, project_name: "Launch", client_id: CLIENT, start_date: "2026-01-01", eta_date: null, created_at: "x" };
const CASES = [
  {
    urls: [`/clients/${CLIENT}`],
    table: "dc_clients",
    shown: { id: CLIENT, client_name: "Bloom", primary_contact_name: "Mia", mobile_number: "1", website_name: "bloom.co", account_owner: { id: ID } },
    teamOnly: { retainer_monthly: 5, lifecycle: "active", source_lead: { id: ID }, contract_start: "x", renewal_date: "x", created_by: ID },
  },
  {
    urls: [`/posts/${ID}`, "/posts", `/posts?client_id=${CLIENT}`],
    table: "dc_posts",
    shown: { id: ID, post_title: "Reel", post_type: "reel", socials: [], post_links: {}, status: "editing", to_be_posted_date: "x" },
    teamOnly: { script: "Hook", shoot_notes: "x", context_description: "x", reference_link: "x", content_pillar: "x", created_by: ID },
  },
  {
    urls: [`/projects/sm/${ID}`, `/projects/sm?client_id=${CLIENT}`, "/projects/sm?all=true"],
    table: "dc_sm_projects",
    shown: { ...PROJECT, socials: {}, is_active: true, team_members: { id: ID, member_name: "Asha" } },
    teamOnly: { committed_reels: 4, committed_single_posts: 2, created_by: ID },
  },
  {
    urls: [`/projects/dev/${ID}`, `/projects/dev?client_id=${CLIENT}`],
    table: "dc_dev_projects",
    shown: { ...PROJECT, description: "Site", staging_url: "x", repo_url: "x", production_url: "x", status: "active" },
    teamOnly: { created_by: ID, updated_at: "x" },
  },
  {
    urls: [`/projects/other/${ID}`, `/projects/other?client_id=${CLIENT}`],
    table: "dc_other_projects",
    shown: { ...PROJECT, description: "Print", is_active: true },
    teamOnly: { created_by: ID, updated_at: "x" },
  },
  {
    urls: [`/team-members/${ID}`, "/team-members", `/team-members?ids=${ID}`],
    table: "dc_team_members",
    shown: { id: ID, member_name: "Asha" },
    teamOnly: { email: "asha@agency.co", mobile_number: "1", on_leave: true, role: { name: "Writer" } },
  },
  {
    urls: ["/results/ad-accounts"],
    table: "dc_growth_ad_accounts",
    shown: { id: ID, account_name: "Ads", currency_code: "INR", platform: "google_ads", last_synced_at: "x" },
    teamOnly: { ad_account_id: "123", manager_id: "987" },
  },
  {
    urls: ["/results/organic-accounts"],
    table: "dc_growth_organic_accounts",
    shown: { id: ID, platform: "instagram", account_name: "Bloom", followers: 9, client_id: CLIENT, last_synced_at: "x" },
    teamOnly: { account_id: "178" },
  },
];
const ADDRESSES = CASES.flatMap(({ urls, ...rest }) => urls.map((url) => ({ url, ...rest })));

// The first row that this login gets
async function getRow({ url, table, shown, teamOnly }, login) {
  const row = { ...shown, ...teamOnly, team: [] };
  fakeSupabase({
    "/rest/v1/dc_profiles": [200, [login]],
    [`/rest/v1/${table}`]: [200, [row]],
    "/rest/v1/": [200, []],
  });
  const answer = (await send("GET", url, { token })).json();
  return Array.isArray(answer) ? answer[0] : answer;
}

describe.each(ADDRESSES)("$url", (address) => {
  test("gives a client what the portal shows, and not what only the team gets", async () => {
    const row = await getRow(address, CLIENT_LOGIN);
    expect(row).toMatchObject(address.shown);
    for (const field of Object.keys(address.teamOnly)) expect(row).not.toHaveProperty(field);
  });

  test("still gives a team member everything", async () => {
    expect(await getRow(address, TEAM_LOGIN)).toMatchObject({ ...address.shown, ...address.teamOnly });
  });
});
