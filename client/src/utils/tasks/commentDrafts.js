// Comments that were typed but not sent, by reader and task. They are kept until the page is loaded again, so a comment is
// still there after the task was closed or its form was opened
const drafts = new Map();

export const getCommentDraft = (key) => drafts.get(key) ?? "";

export const keepCommentDraft = (key, text) => void drafts.set(key, text);
