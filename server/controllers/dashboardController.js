import { getAllRows } from "../lib/getAllRows";
import { dateInIndia } from "../lib/indiaTime";
import { getReachableProjectIds } from "../lib/projects/ownProjects";
import { toClock } from "../lib/shootSlots";
import { getTeamMember } from "../lib/signedInUser";

const POST_COLUMNS = `id, project_id, post_title, status, to_be_posted_date, to_be_posted_time, created_by,
  projects:dc_sm_projects ( project_name, clients:dc_clients ( client_name ) )`;

// Only the contents that are still open: the shoot is not completed yet
const PLAN_COLUMNS = `id, plan_name, shoot_date, shoot_incharge_id, clients:dc_clients ( client_name ),
  contents:dc_production_plan_items ( id, manager_approval, shoot_incharge_approval, client_approval )`;

const SHOOT_COLUMNS = `id, client_id, start_time, end_time, notes, status, production_plan_id,
  clients:dc_clients ( client_name ), production_plans:dc_production_plans ( plan_name )`;

// Get the user's own posts for the Dashboard: those planned for today, the older ones that are still not posted,
// and those with suggested changes. Row level security picks them: every post, or those of their projects and those
// they created
export async function getTodaysPosts(_req, res) {
  const today = dateInIndia();
  const query = res.locals.supabase
    .from("dc_posts")
    .select(POST_COLUMNS)
    .or(
      `to_be_posted_date.eq.${today},and(to_be_posted_date.lt.${today},status.neq.posted),status.eq.changes_suggested`,
    )
    .order("to_be_posted_date")
    .order("id");
  const rows = await getAllRows(query);
  res.json(
    rows.map(({ projects, ...post }) => ({
      ...post,
      project_name: projects?.project_name,
      client_name: projects?.clients?.client_name,
    })),
  );
}

// Get the production plans for the Dashboard: those with open contents, and those whose shoot is still to come.
// Row level security picks them: every plan, or those they manage, shoot, work on or created
export async function getTodaysPlans(_req, res) {
  const query = res.locals.supabase
    .from("dc_production_plans")
    .select(PLAN_COLUMNS)
    .eq("contents.shoot_completed", false)
    .is("contents.moved_to_post_id", null)
    .order("shoot_date")
    .order("id");
  const plans = await getAllRows(query);
  const today = dateInIndia();
  res.json(
    plans
      .filter((plan) => plan.contents.length > 0 || plan.shoot_date >= today)
      .map(({ clients, ...plan }) => ({ ...plan, client_name: clients?.client_name ?? "" })),
  );
}

// The ids of the clients of these projects
async function getClientIds(supabase, projectIds) {
  const { data } = await supabase.from("dc_sm_projects").select("client_id").in("id", projectIds).throwOnError();
  return data.map((project) => project.client_id);
}

// Get the user's own shoots of today that are not cancelled, the earliest first: every one for who may read all projects,
// else those of their plans and of the clients of their projects
export async function getTodaysShoots(_req, res) {
  const { supabase } = res.locals;
  const { data } = await supabase
    .from("dc_shoot_bookings")
    .select(SHOOT_COLUMNS)
    .eq("shoot_date", dateInIndia())
    .neq("status", "cancelled")
    .order("start_time")
    .throwOnError();

  // Who may read shoots may read every shoot, but row level security gives only the user's own plans:
  // a shoot that comes with its plan is theirs
  const projectIds = await getReachableProjectIds(supabase, await getTeamMember(res.locals), "projects.read");
  const clientIds = projectIds?.length ? await getClientIds(supabase, projectIds) : [];
  const shoots = projectIds
    ? data.filter((shoot) => shoot.production_plans || clientIds.includes(shoot.client_id))
    : data;

  res.json(
    shoots.map(({ client_id: _clientId, clients, production_plans, ...shoot }) => ({
      ...shoot,
      start_time: toClock(shoot.start_time),
      end_time: toClock(shoot.end_time),
      client_name: clients?.client_name ?? "",
      plan_name: production_plans?.plan_name ?? null,
    })),
  );
}
