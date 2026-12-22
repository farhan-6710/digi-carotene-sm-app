import { getTeamMemberInitials } from "@/features/team-management/utils/teamMemberDisplayUtils";
import { cn } from "@/shared/lib/utils";

const sizeClasses = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
};

export function MemberInitialsAvatar({
  name,
  size = "sm",
  className,
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/15 font-semibold text-primary leading-none",
        sizeClasses[size],
        className,
      )}
      aria-hidden="true"
    >
      {getTeamMemberInitials(name)}
    </span>
  );
}
