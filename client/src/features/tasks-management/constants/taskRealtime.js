/** Bursts of changes (a bulk edit, several comments) cause one reload. */
export const REALTIME_DEBOUNCE_MS = 500;
/** Waits before marking comments read, so a quick open-and-close is not a read. */
export const MARK_READ_DELAY_MS = 1000;
/** Unread badge shows this and above as "99+". */
export const UNREAD_BADGE_MAX = 99;
