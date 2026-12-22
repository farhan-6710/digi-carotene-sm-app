const REPLACEMENTS = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

// Text that someone typed, made safe for the HTML of an email
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (character) => REPLACEMENTS[character]);
