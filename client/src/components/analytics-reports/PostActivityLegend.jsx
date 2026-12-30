import { POST_ACTIVITY_COLORS } from "@/constants/analytics-reports/postActivity";

// "Less" to "More" with the colours of the activity graph
export function PostActivityLegend() {
  return (
    <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
      <span>Less</span>
      <div className="flex items-center gap-1">
        {POST_ACTIVITY_COLORS.map((color) => (
          <span key={color} className={`size-[11px] rounded-[3px] ${color}`} />
        ))}
      </div>
      <span>More</span>
    </div>
  );
}
