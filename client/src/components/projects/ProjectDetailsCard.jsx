import { format, parseISO } from "date-fns";
import { CalendarCheck, CalendarDays, CalendarPlus, Link2, UserRound, Users } from "lucide-react";

import { ProjectDueDate } from "@/components/projects/ProjectDueDate";
import { ProjectLinks } from "@/components/projects/ProjectLinks";
import { ProjectTeamAvatars } from "@/components/projects/ProjectTeamAvatars";
import { DetailsCard } from "@/components/shared/DetailsCard";
import { usePermissions } from "@/hooks/shared/usePermissions";

const formatDay = (date) => format(date, "MMM d, yyyy");

// The details of a project of any kind: its people, links and dates, then its description. What is not passed is left
// out. The people open their pages for those who may see the team
export function ProjectDetailsCard({ project, teamMembers }) {
  const { can } = usePermissions();
  const hasLinks = "socials" in project || "repo_url" in project;
  const details = [
    { label: "Manager", value: project.team_members?.member_name ?? "—", icon: UserRound },
    teamMembers && {
      label: "Team",
      value: <ProjectTeamAvatars members={teamMembers} isLinked={can("team.read")} />,
      icon: Users,
    },
    hasLinks && { label: "Links", value: <ProjectLinks project={project} />, icon: Link2 },
    { label: "Due", value: <ProjectDueDate project={project} />, icon: CalendarCheck },
    { label: "Start", value: project.start_date ? formatDay(parseISO(project.start_date)) : "—", icon: CalendarDays },
    { label: "Added", value: formatDay(new Date(project.created_at)), icon: CalendarPlus },
  ].filter(Boolean);

  return <DetailsCard details={details} text={project.description} />;
}
