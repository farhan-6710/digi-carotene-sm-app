import { guestSupabase } from "../lib/supabase";

// The fields that the shared pages show
const PROJECT_FIELDS = ["id", "project_name", "socials", "start_date", "eta_date", "created_at"];
const POST_FIELDS = [
  "id", "post_title", "socials", "status", "to_be_posted_date", "to_be_posted_time", "posted_date", "posted_time",
];
const PLAN_FIELDS = [
  "id", "plan_name", "plan_description", "shoot_date", "reels_count", "images_count", "carousels_count",
];
const CONTENT_FIELDS = [
  "id", "item_name", "shoot_date", "context_description", "content_pillar", "script", "reference_link",
  "manager_approval", "shoot_incharge_approval", "client_approval", "shoot_completed", "shoot_notes", "post_type",
  "socials", "moved_to_post_id",
];

const ORGANISATION_FIELDS = ["organisation_name", "email", "logo_url"];

const INVALID_LINK = { error: "This share link is invalid." };

const pick = (row, fields) => Object.fromEntries(fields.map((field) => [field, row[field]]));

// Null when there is no client or no such person. The database then gives null, or a person without an id
const toClient = (client) => (client?.id ? pick(client, ["id", "client_name"]) : null);
const toMember = (member) => (member?.id ? pick(member, ["id", "member_name"]) : null);

// Get the project of a share link with its posts, newest planned date first
export async function getSharedProject(req, res) {
  const { data } = await guestSupabase.rpc("dc_fetch_shared_project", { p_token: req.params.token }).throwOnError();
  if (!data?.project) return res.status(404).json(INVALID_LINK);

  res.json({
    organisation: pick(data.organisation, ORGANISATION_FIELDS),
    project: {
      ...pick(data.project, PROJECT_FIELDS),
      clients: toClient(data.client),
      team_members: toMember(data.manager),
    },
    posts: data.posts.map((post) => pick(post, POST_FIELDS)),
  });
}

// Get the production plan of a share link with its contents, in their order
export async function getSharedPlan(req, res) {
  const { data } = await guestSupabase
    .rpc("dc_fetch_shared_production_plan", { p_token: req.params.token })
    .throwOnError();
  if (!data?.plan) return res.status(404).json(INVALID_LINK);

  res.json({
    organisation: pick(data.organisation, ORGANISATION_FIELDS),
    plan: {
      ...pick(data.plan, PLAN_FIELDS),
      clients: toClient(data.client),
      manager: toMember(data.manager),
      shoot_incharge: toMember(data.shoot_incharge),
    },
    contents: data.items.map((content) => pick(content, CONTENT_FIELDS)),
  });
}
