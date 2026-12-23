import { Link } from "react-router";

import { EmptyCell } from "@/components/shared/EmptyCell";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { buildTeamMemberDetailPath } from "@/constants/routes/teamMembersRoutes";

// The people on a project, with their name when you point at them. isLinked: each opens the page of that person
export function ProjectTeamAvatars({ members, isLinked }) {
  if (members.length === 0) return <EmptyCell />;

  return (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-1">
        {members.map((member) => (
          <Tooltip key={member.id}>
            <TooltipTrigger asChild>
              {isLinked ? (
                <Link
                  to={buildTeamMemberDetailPath(member.id)}
                  className="relative touch-area inline-flex shrink-0 rounded-full"
                  aria-label={member.member_name}
                >
                  <PersonAvatar name={member.member_name} />
                </Link>
              ) : (
                <span className="inline-flex shrink-0 rounded-full">
                  <PersonAvatar name={member.member_name} />
                  <span className="sr-only">{member.member_name}</span>
                </span>
              )}
            </TooltipTrigger>
            <TooltipContent side="top">{member.member_name}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
