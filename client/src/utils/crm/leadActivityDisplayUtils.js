import { format } from "date-fns";

import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

export function formatLeadDateTime(date, time) {
  const parsed = parseUrlDateParam(date);
  const trimmedTime = time?.trim() ?? "";

  if (!parsed) {
    return trimmedTime ? `${date} · ${trimmedTime}` : date;
  }

  if (!trimmedTime) {
    return format(parsed, "MMMM do yyyy");
  }

  return formatPostScheduleLabel(
    parsed.getFullYear(),
    parsed.getMonth() + 1,
    parsed.getDate(),
    trimmedTime,
  );
}
