// A link or bold words in a line of an answer
export const LINK_OR_BOLD = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*/g;

// A page of this app. "//" or "/\\" at the start would lead to another website
export const IN_APP_LINK = /^\/(?![/\\])/;

export const HEADING = /^\s*#{1,6}\s+/;
export const BULLET = /^\s*[-*•]\s+/;
export const NUMBER = /^\s*(\d+)[.)]\s+/;
export const TABLE_ROW = /^\s*\|/;

// The line between the head and the rows of a table: |---|---:|
export const TABLE_LINE = /^\s*\|[\s:|-]+$/;
