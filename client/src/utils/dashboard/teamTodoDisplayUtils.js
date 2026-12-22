import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

export function formatTeamTodoEta(date, time) {
  const parsed = parseUrlDateParam(date);
  if (!parsed) return `${date} · ${time}`;
  return formatPostScheduleLabel(
    parsed.getFullYear(),
    parsed.getMonth() + 1,
    parsed.getDate(),
    time,
  );
}
