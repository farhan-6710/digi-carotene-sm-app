import { daysFromToday, dayText } from "@/utils/shared/dayText";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

// "Overdue since yesterday", or for today since which time
export const overdueText = (day, time, now = new Date()) =>
  keepTimeTogether(`Overdue since ${daysFromToday(day, now) === 0 ? time : dayText(day, now)}`);
