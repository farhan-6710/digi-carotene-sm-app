import { getAllRows } from "../lib/getAllRows";
import { dateInIndia } from "../lib/indiaTime";
import { getOwnProjectIds } from "../lib/postProjects";
import { toClock } from "../lib/shootSlots";

const POST_COLUMNS = `id, post_title, status, to_be_posted_date, to_be_posted_time,
  projects:sm_projects ( project_name, clients ( client_name ) )`;

// Only the contents that are still open: the shoot is not completed yet
const PLAN_COLUMNS = `id, plan_name, shoot_date, shoot_incharge_id, clients ( client_name ),
  contents:production_plan_items ( id, manager_approval, shoot_incharge_approval, client_approval )`;

const SHOOT_COLUMNS = `id, start_time, end_time, notes, status, production_plan_id,
  clients ( client_name ), production_plans ( plan_name )`;

// Get the user's own posts for the Today page: those planned for today, the older ones that are still not posted,
// and those with suggested changes. All for an admin, else those of the projects they manage or work on
export async function getTodaysPosts(_req, res) {
  // No projects means no posts, not all posts
  const projectIds = await getOwnProjectIds(res.locals);
  if (projectIds?.length === 0) return res.json([]);

  const today = dateInIndia();
  const query = res.locals.supabase
    .from("posts")
    .select(POST_COLUMNS)
    .or(
      `to_be_posted_date.eq.${today},and(to_be_posted_date.lt.${today},status.neq.posted),status.eq.changes_suggested`,
    )
    .order("to_be_posted_date")
    .order("id");
  if (projectIds) query.in("project_id", projectIds);
  const rows = await getAllRows(query);
  res.json(
    rows.map(({ projects, ...post }) => ({
      ...post,
      project_name: projects?.project_name,
      client_name: projects?.clients?.client_name,
    })),
  );
}

// Get the production plans for the Today page: those with open contents, and those whose shoot is still to come.
// Row level security picks the plans that the user may open
export async function getTodaysPlans(_req, res) {
  const query = res.locals.supabase
    .from("production_plans")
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

// Get the shoots of today that are not cancelled, the earliest first
export async function getTodaysShoots(_req, res) {
  const { data } = await res.locals.supabase
    .from("shoot_bookings")
    .select(SHOOT_COLUMNS)
    .eq("shoot_date", dateInIndia())
    .neq("status", "cancelled")
    .order("start_time")
    .throwOnError();
  res.json(
    data.map(({ clients, production_plans, ...shoot }) => ({
      ...shoot,
      start_time: toClock(shoot.start_time),
      end_time: toClock(shoot.end_time),
      client_name: clients?.client_name ?? "",
      plan_name: production_plans?.plan_name ?? null,
    })),
  );
}
