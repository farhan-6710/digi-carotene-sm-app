import { statusLabels, statusOptions } from "@/constants/posts/postsManagement";
import { LATE_COLOR, POST_COLORS } from "@/utils/posts/postColor";

const COLORS = [
  ...statusOptions.map((status) => ({ label: statusLabels[status], color: POST_COLORS[status] })),
  { label: "Late", color: LATE_COLOR },
];

// What each colour in the calendar means
export function PostsCalendarLegend() {
  return (
    <ul aria-label="Colours" className="mt-3 flex shrink-0 flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {COLORS.map(({ label, color }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </li>
      ))}
    </ul>
  );
}
