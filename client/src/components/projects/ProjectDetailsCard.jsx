import { format, parseISO } from "date-fns";
import { CalendarDays, CalendarPlus, Link2, Users } from "lucide-react";
import { Link } from "react-router";

import { ProjectLinks } from "@/components/projects/ProjectLinks";
import { DetailsCard } from "@/components/shared/DetailsCard";
import { PersonName } from "@/components/shared/PersonName";
import { DEV_PROJECT_LINK_FIELDS } from "@/constants/projects/devProjectLinkFields";
import { buildTeamMemberDetailPath } from "@/constants/routes/teamMembersRoutes";
import { usePermission } from "@/hooks/shared/usePermission";

const formatDay = (date) => format(date, "MMM d, yyyy");

// The people of a project, one below the other. isLinked: each opens the page of that person
function TeamNames({ members, isLinked }) {
  return (
    <ul className="space-y-2">
      {members.map(({ id, member_name }) => (
        <li key={id}>
          {isLinked ? (
            <Link to={buildTeamMemberDetailPath(id)} className="relative touch-area inline-flex hover:underline">
              <PersonName name={member_name} />
            </Link>
          ) : (
            <PersonName name={member_name} />
          )}
        </li>
      ))}
    </ul>
  );
}

// The quiet facts of a project of any kind: its team, links and dates, then its description. What is empty is left out.
// The status, manager and due date stand in the top card
export function ProjectDetailsCard({ project, teamMembers }) {
  const { can } = usePermission();
  const links = [...Object.values(project.socials ?? {}), ...DEV_PROJECT_LINK_FIELDS.map(({ column }) => project[column])];
  const details = [
    teamMembers?.length > 0 && {
      label: "Team",
      value: <TeamNames members={teamMembers} isLinked={can("team.read")} />,
      icon: Users,
    },
    links.some((link) => link?.trim()) && { label: "Links", value: <ProjectLinks project={project} />, icon: Link2 },
    project.start_date && { label: "Start date", value: formatDay(parseISO(project.start_date)), icon: CalendarDays },
    { label: "Added", value: formatDay(new Date(project.created_at)), icon: CalendarPlus },
  ].filter(Boolean);

  return <DetailsCard details={details} text={project.description} />;
}
