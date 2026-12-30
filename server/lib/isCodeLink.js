const CODE_LINK_PATTERN = /^\s*(javascript|data|vbscript):/i;

// True for a link that would run code instead of opening a page
export const isCodeLink = (value) => CODE_LINK_PATTERN.test(value);
