import { isId } from "../lib/checkId";
import { CONTENT_COLUMNS, CONTENT_NOT_FOUND, CONTENT_TABLE } from "../lib/planContentColumns";
import { findPostProblem, toNewPostColumns } from "../lib/postColumns";
import { findPostProject } from "../lib/postProjects";
import { getTeamMember } from "../lib/signedInUser";

const POST_TIME = "10:00 AM";
const DEFAULT_POST_TYPE = "single_post";
const NOT_ALLOWED = { error: "You don't have permission to do that." };
const ALREADY_MOVED = { error: "This content was already moved to the postings calendar." };
const WRONG_PROJECT = { error: "Please select a valid project or create one first." };

// The post in editing that content becomes, on its own shoot date or else on that of the plan
function toPostFromContent(content, projectId) {
  return {
    projectId,
    postTitle: content.item_name,
    postType: content.post_type ?? DEFAULT_POST_TYPE,
    socials: content.socials,
    toBePostedOn: { date: content.shoot_date ?? content.plan.shoot_date, time: POST_TIME },
    status: "editing",
    contentPillar: content.content_pillar,
    contextDescription: content.context_description,
    script: content.script,
    referenceLink: content.reference_link,
    shootDate: content.shoot_date,
    shootNotes: content.shoot_notes,
    sourceProductionPlanItemId: content.id,
  };
}

// Move content to the postings calendar: { project_id }. It creates the post and marks the content as moved.
// Such a post needs no approval, also when its date is over
export async function movePlanContentToPost(req, res) {
  const { project_id } = req.body;
  if (!isId(project_id)) return res.status(400).json(WRONG_PROJECT);

  const { supabase } = res.locals;
  const member = await getTeamMember(res.locals);
  if (!member) return res.status(403).json(NOT_ALLOWED);

  const { data: content } = await supabase
    .from(CONTENT_TABLE)
    .select(`${CONTENT_COLUMNS}, plan:production_plans ( client_id, shoot_date )`)
    .eq("id", req.params.id)
    .maybeSingle()
    .throwOnError();
  if (!content) return res.status(404).json(CONTENT_NOT_FOUND);
  if (content.moved_to_post_id) return res.status(409).json(ALREADY_MOVED);
  if (!content.shoot_completed) {
    return res.status(400).json({ error: "Only content with a completed shoot can be moved." });
  }
  if (!content.shoot_date && !content.plan.shoot_date) {
    return res.status(400).json({ error: `"${content.item_name}" needs a shoot date before it can be moved.` });
  }

  // The content of one client must not end up in the project of another
  const project = await findPostProject(project_id, member, supabase);
  if (project?.client_id !== content.plan.client_id) return res.status(400).json(WRONG_PROJECT);

  const post = toPostFromContent(content, project_id);
  const problem = findPostProblem(post);
  if (problem) return res.status(400).json({ error: problem });
  const { data: saved } = await supabase
    .from("posts")
    .insert(toNewPostColumns(post))
    .select("id")
    .single()
    .throwOnError();

  // Mark it, but only when nobody else was first. When that fails the post goes again, so a second try adds no double
  const { data: marked, error } = await supabase
    .from(CONTENT_TABLE)
    .update({ moved_to_post_id: saved.id })
    .eq("id", content.id)
    .is("moved_to_post_id", null)
    .select("id");
  if (marked?.length) return res.status(201).json({ post_id: saved.id });

  await supabase.from("posts").delete().eq("id", saved.id).throwOnError();
  if (error) throw error;
  res.status(409).json(ALREADY_MOVED);
}
