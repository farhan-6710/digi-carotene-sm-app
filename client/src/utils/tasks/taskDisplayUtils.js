import { format } from "date-fns";

import { END_OF_DAY_TIME } from "@/constants/tasks/taskForm";
import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

export function formatTaskEta(etaDate, etaTime) {
  const [year, month, day] = etaDate.split("-").map(Number);
  if (!year || !month || !day) return `${etaDate} · ${etaTime}`;
  return keepTimeTogether(formatPostScheduleLabel(year, month, day, etaTime));
}

// The short due time in lists, such as "Aug 27 · 5:00 PM". The end of the day needs no time
export function formatTaskEtaShort(etaDate, etaTime) {
  const [year, month, day] = etaDate.split("-").map(Number);
  if (!year || !month || !day) return `${etaDate} · ${etaTime}`;
  const date = format(new Date(year, month - 1, day), "MMM d");
  return etaTime === END_OF_DAY_TIME ? date : keepTimeTogether(`${date} · ${etaTime}`);
}
