const escapeForPattern = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Finds "@Name" of these people as whole names. The longest name comes first, so "@Sara Khan" is not read as "@Sara"
function buildNamePattern(names) {
  const longestFirst = names.toSorted((a, b) => b.length - a.length).map(escapeForPattern);
  return new RegExp(`(@(?:${longestFirst.join("|")}))(?=\\s|$|[.,!?;:])`, "g");
}

// The ids of the people named with @Name in a comment
export function findMentionedIds(text, people) {
  if (people.length === 0) return [];
  const mentions = text.match(buildNamePattern(people.map((person) => person.member_name))) ?? [];
  return people.filter((person) => mentions.includes(`@${person.member_name}`)).map((person) => person.id);
}

// A comment in pieces, [{ text, isMention }], so the names in it can be highlighted
export function splitMentions(text, names) {
  if (names.length === 0) return [{ text, isMention: false }];
  // The brackets in the pattern keep the names in the result, on every second place
  return text
    .split(buildNamePattern(names))
    .map((piece, index) => ({ text: piece, isMention: index % 2 === 1 }))
    .filter((piece) => piece.text !== "");
}

// The @ that is being typed right before the cursor: { start, query }, or null
export function getTypedMention(text, cursor) {
  const match = text.slice(0, cursor).match(/(?:^|\s)@(\S*)$/);
  return match ? { start: cursor - match[1].length - 1, query: match[1] } : null;
}

// Put a chosen name in the place of what was typed after the @. Returns the new text and where the cursor goes
export function insertMention(text, cursor, start, name) {
  const before = `${text.slice(0, start)}@${name} `;
  return { text: before + text.slice(cursor), cursor: before.length };
}
