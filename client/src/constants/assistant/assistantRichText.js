export const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

// A page of this app. "//" or "/\\" at the start would lead to another website
export const IN_APP_LINK = /^\/(?![/\\])/;

export const LIST_ITEM = /^\s*[-*]\s+/;

export const WORD_CLASS = "inline-block animate-stream-word";

export const CHAR_CLASS = "inline-block animate-stream-char";
