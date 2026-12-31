import { formatDate } from "@/utils/shared/formatDate";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

export function formatPostedOn(postedDate, postedTime) {
  if (!postedDate || !postedTime) return "—";
  return `${formatDate(postedDate)} · ${keepTimeTogether(postedTime)}`;
}
