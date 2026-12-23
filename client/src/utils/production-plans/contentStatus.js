import { APPROVALS } from "@/constants/production-plans/approvals";

// Content whose shoot is not completed yet and that is not a post yet, the same as on the Dashboard
export const isOpenContent = (content) => !content.shoot_completed && !content.moved_to_post_id;

export const isAllApproved = (content) => APPROVALS.every(({ name }) => content[name] === "approved");

export const isRejected = (content) => APPROVALS.some(({ name }) => content[name] === "rejected");

// Content whose shoot is completed and that is not a post yet
export const canMoveToPosts = (content) => content.shoot_completed && !content.moved_to_post_id;

// The approvals of open content that wait for the person looking
export const getOwnWaitingApprovals = (content, access) =>
  isOpenContent(content) ? access.ownApprovals.filter((name) => content[name] === "pending") : [];

// True when the person looking has to approve this content, or to change it because it was rejected
export const waitsForPerson = (content, access) =>
  getOwnWaitingApprovals(content, access).length > 0 ||
  (access.changesRejected && isOpenContent(content) && isRejected(content));

// "you, shoot incharge and client": who gave this answer, or has not answered yet
function getApproverNames(content, answer, access) {
  const names = APPROVALS.filter(({ name }) => content[name] === answer).map(({ name, label }) =>
    access.ownApprovals.includes(name) ? "you" : label.toLowerCase(),
  );
  const unique = [...new Set(names)];
  return unique.length < 2 ? unique.join("") : `${unique.slice(0, -1).join(", ")} and ${unique.at(-1)}`;
}

// What a client reads while not everything is approved: their own turn first, then what the team does
function getClientLabel(content) {
  if (content.client_approval === "pending") return "Waiting for you";
  if (content.client_approval === "rejected") return "You asked for a change";
  return isRejected(content) ? "We are changing it" : "We are checking it";
}

// How far content is, for StatusLabel. The three blocks: approved, shot, in Posts
export function getContentStatus(content, access) {
  if (content.moved_to_post_id) return { label: "In Posts", steps: 3, done: 3 };
  if (content.shoot_completed) return { label: "Shot", steps: 3, done: 2 };
  if (isAllApproved(content)) return { label: "Ready to shoot", steps: 3, done: 1 };

  const answer = isRejected(content) ? "rejected" : "pending";
  const teamLabel = `${answer === "rejected" ? "Rejected by" : "Waiting for"} ${getApproverNames(content, answer, access)}`;
  return {
    label: access.isClient ? getClientLabel(content) : teamLabel,
    steps: 3,
    done: 0,
    isWaiting: answer === "pending",
    needsYou: waitsForPerson(content, access),
  };
}

// The contents for ?show=: those that wait for one approval, the rejected ones, those that can be shot,
// or for a client those they want changed and those that only wait for the team
export function filterContents(contents, show) {
  if (show === "all") return contents;
  const open = contents.filter(isOpenContent);
  if (show === "rejected") return open.filter(isRejected);
  if (show === "ready") return open.filter(isAllApproved);
  if (show === "changes") return open.filter((content) => content.client_approval === "rejected");
  if (show === "team") return open.filter((content) => content.client_approval === "approved" && !isAllApproved(content));
  const { name } = APPROVALS.find((approval) => approval.id === show);
  return open.filter((content) => content[name] === "pending");
}
