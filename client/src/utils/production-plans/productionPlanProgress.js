import { CONTENTS_SHOW_VALUES } from "@/constants/production-plans/approvals";
import { filterContents, isAllApproved, isOpenContent, waitsForPerson } from "@/utils/production-plans/planContentStatus";

// How far a plan is, for StatusLabel, with the same three blocks as a content: approved, shot, in Posts
export function getPlanProgress(contents, access) {
  const total = contents.length;
  if (!total) return { label: "No contents yet", steps: 3, done: 0 };

  const open = contents.filter(isOpenContent);
  if (!open.length) {
    const inPosts = contents.filter((content) => content.moved_to_post_id).length;
    if (inPosts === total) return { label: "All in Posts", steps: 3, done: 3 };
    return { label: inPosts ? `${inPosts} of ${total} in Posts` : "All shot", steps: 3, done: 2 };
  }

  const shot = total - open.length;
  const ready = open.filter(isAllApproved).length;
  if (ready === open.length) return { label: shot ? `${shot} of ${total} shot` : "Ready to shoot", steps: 3, done: 1 };
  return {
    label: `${shot + ready} of ${total} approved`,
    steps: 3,
    done: 0,
    isWaiting: true,
    needsYou: contents.some((content) => waitsForPerson(content, access)),
  };
}

// The steps of a plan with how many contents are through each one, for StepsBar. What is shot was approved before
export function getPlanStepNames(contents) {
  const total = contents.length;
  const shot = contents.filter((content) => !isOpenContent(content)).length;
  const approved = shot + contents.filter((content) => isOpenContent(content) && isAllApproved(content)).length;
  const inPosts = contents.filter((content) => content.moved_to_post_id).length;
  return [`Approved ${approved} of ${total}`, `Shot ${shot} of ${total}`, `In Posts ${inPosts} of ${total}`];
}

// How many contents each choice of ?show= has: { manager, incharge, client, rejected, ready, changes, team }
export const countWaiting = (contents) =>
  Object.fromEntries(CONTENTS_SHOW_VALUES.map((show) => [show, filterContents(contents, show).length]));
