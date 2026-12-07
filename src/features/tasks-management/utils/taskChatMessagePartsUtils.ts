import type { MessagePart } from "@/features/tasks-management/types/taskChat";

/** Split message body so `@Name` and `/Title` tokens can be highlighted. */
export function splitMessageWithMentions(
  body: string,
  participantNames: string[],
  subtaskTitles: string[] = [],
): MessagePart[] {
  if (!body) return [{ text: body, isMention: false }];

  const personEscaped = [...participantNames]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const subtaskEscaped = [...subtaskTitles]
    .sort((a, b) => b.length - a.length)
    .map((title) => title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));

  const patterns: Array<{
    regex: RegExp;
    isSubtaskMention: boolean;
  }> = [];

  if (personEscaped.length > 0) {
    patterns.push({
      regex: new RegExp(
        `(@(?:${personEscaped.join("|")}))(?=\\s|$|[.,!?;:])`,
        "g",
      ),
      isSubtaskMention: false,
    });
  }
  if (subtaskEscaped.length > 0) {
    patterns.push({
      regex: new RegExp(
        `(/(?:${subtaskEscaped.join("|")}))(?=\\s|$|[.,!?;:])`,
        "g",
      ),
      isSubtaskMention: true,
    });
  }

  if (patterns.length === 0) {
    return [{ text: body, isMention: false }];
  }

  type Hit = {
    index: number;
    length: number;
    text: string;
    isSubtaskMention: boolean;
  };

  const hits: Hit[] = [];
  for (const pattern of patterns) {
    for (const match of body.matchAll(pattern.regex)) {
      hits.push({
        index: match.index ?? 0,
        length: match[0].length,
        text: match[1] ?? match[0],
        isSubtaskMention: pattern.isSubtaskMention,
      });
    }
  }

  hits.sort((a, b) => a.index - b.index || b.length - a.length);

  const parts: MessagePart[] = [];
  let lastIndex = 0;
  for (const hit of hits) {
    if (hit.index < lastIndex) continue;
    if (hit.index > lastIndex) {
      parts.push({ text: body.slice(lastIndex, hit.index), isMention: false });
    }
    parts.push({
      text: hit.text,
      isMention: true,
      isSubtaskMention: hit.isSubtaskMention,
    });
    lastIndex = hit.index + hit.length;
  }
  if (lastIndex < body.length) {
    parts.push({ text: body.slice(lastIndex), isMention: false });
  }
  return parts.length > 0 ? parts : [{ text: body, isMention: false }];
}
