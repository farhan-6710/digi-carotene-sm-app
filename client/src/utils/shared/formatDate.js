import { format, parseISO } from "date-fns";

// "2026-12-03" as "Dec 3, 2026", or "—" without a day
export const formatDate = (date) => (date ? format(parseISO(date), "MMM d, yyyy") : "—");
