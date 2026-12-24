import { format, parseISO, subDays } from "date-fns";

import { STORED_DAYS } from "@/constants/analytics-reports/client-report/clientReport";
import { formatReportDay } from "@/utils/analytics-reports/client-report/reportPeriod";

const toDay = (date) => format(date, "yyyy-MM-dd");

// The first day that the last update loaded, or null when that is not known
export const firstLoadedDay = (account) =>
  account.last_synced_at ? toDay(subDays(parseISO(account.last_synced_at), STORED_DAYS - 1)) : null;

// Says so when the last update was before the end of the period. A note has a `text` for the PDF and the screen,
// and a `hint` for the team, only on the screen
export function getOldDataNotes(account, to, page) {
  if (!account.last_synced_at) return [];
  const loadedDay = toDay(parseISO(account.last_synced_at));
  const today = toDay(new Date());
  if (loadedDay >= (to < today ? to : today)) return [];
  return [{ text: `Numbers up to ${formatReportDay(loadedDay)}.`, hint: `Choose "Update numbers" on the ${page} page to add the newer days.` }];
}
