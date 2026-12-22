import { QUICK_ADD_ME } from "@/features/tasks-management/constants/quickAdd";

const normalise = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** `@sri` finds the one person whose name has a word starting with it. `@me` is the signed-in person. */
export function resolveMentions(mentions, members, meId) {
  const ids = [];
  const problems = [];

  for (const mention of mentions) {
    if (mention.toLowerCase() === QUICK_ADD_ME && meId) {
      ids.push(meId);
      continue;
    }
    const wanted = normalise(mention);
    const matches = members.filter((member) =>
      member.member_name.split(/\s+/).some((word) => normalise(word).startsWith(wanted)),
    );
    if (matches.length === 1) ids.push(matches[0].id);
    else problems.push(matches.length === 0 ? `No one is called @${mention}.` : `Several people match @${mention}.`);
  }
  return { ids: [...new Set(ids)], problems };
}
