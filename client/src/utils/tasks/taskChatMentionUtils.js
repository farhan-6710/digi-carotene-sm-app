function getActiveTriggerMention(text, cursorIndex, trigger, kind) {
  const before = text.slice(0, cursorIndex);
  const triggerIndex = before.lastIndexOf(trigger);
  if (triggerIndex < 0) return null;

  if (triggerIndex > 0) {
    const charBefore = before[triggerIndex - 1];
    if (charBefore && !/\s/.test(charBefore)) return null;
  }

  const query = before.slice(triggerIndex + 1);
  if (/\s/.test(query)) return null;

  return { startIndex: triggerIndex, query, kind };
}

// Detect an open `@mention` at the caret (no whitespace after `@`)
export function getActiveMention(text, cursorIndex, options = {}) {
  const allowSubtaskMentions = options.allowSubtaskMentions !== false;
  const atMention = getActiveTriggerMention(text, cursorIndex, "@", "person");
  if (!allowSubtaskMentions) {
    return atMention;
  }

  const slashMention = getActiveTriggerMention(
    text,
    cursorIndex,
    "/",
    "subtask",
  );

  if (atMention && slashMention) {
    return atMention.startIndex >= slashMention.startIndex
      ? atMention
      : slashMention;
  }
  return atMention ?? slashMention;
}

export function filterMentionParticipants(participants, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return participants;
  return participants.filter((member) =>
    member.member_name.toLowerCase().includes(normalized),
  );
}

export function filterSubtaskMentionOptions(subtasks, query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return subtasks;
  return subtasks.filter((subtask) =>
    subtask.title.toLowerCase().includes(normalized),
  );
}

// Puts the picked name into the text, and says where the cursor goes
export function insertMention(text, cursorIndex, mention, label) {
  const before = text.slice(0, mention.startIndex);
  const after = text.slice(cursorIndex);
  const prefix = mention.kind === "subtask" ? "/" : "@";
  const inserted = `${prefix}${label} `;
  const nextText = `${before}${inserted}${after}`;
  const nextCursor = before.length + inserted.length;
  return { nextText, nextCursor };
}
