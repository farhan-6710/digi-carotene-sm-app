import { format } from "date-fns";
import { Link } from "react-router";

import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { projectProfileStatItems } from "@/features/sm-projects/constants/projectProfileStats";
import { ProjectTeamMemberAvatars } from "@/features/sm-projects/components/ProjectTeamMemberAvatars";
import type { ProjectProfileCardProps } from "@/features/sm-projects/types/projectDetail";
import { cn } from "@/shared/lib/utils";
import { ProfileCardHeader } from "@/shared/components/ProfileCardHeader";
import { SocialPlatformButtons } from "@/shared/components/SocialPlatformButtons";

export function ProjectProfileCard({
  project,
  postStats,
  teamMembers,
  hideClientLink = false,
  actions,
}: ProjectProfileCardProps) {
  const clientName = project.clients?.client_name ?? "—";

  const details = [
    {
      label: "Client",
      value:
        project.client_id && !hideClientLink ? (
          <Link
            to={buildClientDetailPath(project.client_id)}
            className="text-primary hover:underline"
          >
            {clientName}
          </Link>
        ) : (
          clientName
        ),
    },
    {
      label: "Manager",
      value: project.team_members?.member_name ?? "—",
    },
    {
      label: "Team members",
      value: <ProjectTeamMemberAvatars members={teamMembers} />,
    },
    {
      label: "Socials",
      value: <SocialPlatformButtons socials={project.socials} />,
    },
    {
      label: "Start date",
      value: project.start_date
        ? format(new Date(project.start_date), "MMM d, yyyy")
        : "—",
    },
    {
      label: "ETA",
      value: project.eta_date
        ? format(new Date(project.eta_date), "MMM d, yyyy")
        : "—",
    },
    {
      label: "Created",
      value: format(new Date(project.created_at), "MMM d, yyyy"),
    },
  ];

  return (
    <div className="rounded-xl border border-border bg-card shadow-xs">
      <ProfileCardHeader eyebrow="Project profile" title={project.project_name} actions={actions} />

      <div className="grid grid-cols-2 gap-px border-b border-border bg-border sm:grid-cols-4">
        {projectProfileStatItems.map((item) => (
          <div key={item.label} className="bg-card px-4 py-3 sm:px-5">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{item.label}</p>
            <p className={cn("mt-1 text-2xl font-semibold tracking-tight tabular-nums", item.valueClassName)}>
              {item.getValue(postStats)}
            </p>
          </div>
        ))}
      </div>

      <div className="divide-y divide-border/60">
        {details.map((detail) => (
          <div key={detail.label} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-5">
            <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{detail.label}</span>
            <div className="shrink-0 text-sm text-foreground">{detail.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
