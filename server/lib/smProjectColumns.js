import { cleanText } from "./cleanText";
import { findProjectProblem, isCodeLink, toProjectColumns } from "./projectColumns";

const PLATFORMS = ["facebook", "instagram", "linkedin", "youtube", "google"];

// How many posts of each type were promised: [column, name in the message]
const COUNTS = [
  ["committed_single_posts", "Committed single posts"],
  ["committed_carousels", "Committed carousels"],
  ["committed_reels", "Committed reels"],
  ["committed_stories", "Committed stories"],
  ["committed_videos", "Committed videos"],
];

const isCount = (value) => Number.isInteger(value) && value >= 0;

// The first count that can't be saved, or null. A count that was not sent is 0
function findCountProblem(body) {
  const wrong = COUNTS.find(([column]) => body[column] != null && !isCount(body[column]));
  return wrong ? `${wrong[1]} must be a whole number 0 or greater.` : null;
}

// Why these social links can't be saved, or null
export function findSocialsProblem(socials) {
  if (!socials || typeof socials !== "object") return "Social links are missing.";
  return PLATFORMS.some((platform) => isCodeLink(socials[platform])) ? "Enter a valid web address." : null;
}

// Only the platforms we know, and only those with a link
export function toSocials(socials) {
  const links = PLATFORMS.map((platform) => [platform, cleanText(socials[platform])]);
  return Object.fromEntries(links.filter(([, link]) => link));
}

// Why this social media project can't be saved, or null
export function findSmProjectProblem(body) {
  const { socials, is_active } = body;
  if (is_active !== undefined && typeof is_active !== "boolean") return "Pick active or inactive.";
  return findProjectProblem(body) ?? findSocialsProblem(socials) ?? findCountProblem(body);
}

// The columns to save. When the form does not send is_active, the database keeps what it has
export function toSmProjectColumns(body) {
  return {
    ...toProjectColumns(body),
    ...Object.fromEntries(COUNTS.map(([column]) => [column, body[column] ?? 0])),
    socials: toSocials(body.socials),
    is_active: body.is_active,
  };
}
