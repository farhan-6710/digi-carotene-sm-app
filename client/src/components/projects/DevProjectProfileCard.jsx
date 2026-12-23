import { format } from "date-fns";
import { ProfileCardHeader } from "@/components/shared/ProfileCardHeader";
import { Link } from "react-router";

import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { DevProjectExternalLink } from "@/components/projects/DevProjectExternalLink";
import { DEV_PROJECT_STATUS_LABELS } from "@/constants/projects/devProjectStatus";
import { ActiveStatusLabel } from "@/components/shared/ActiveStatusLabel";

// The details of a development project: client, team, dates, status and links
export function DevProjectProfileCard({
  project,
  hideClientLink = false,
}) {
  const clientName = project.clients?.client_name ?? "—";

  const details = [
    {
      label: "Client",
      value:
        !hideClientLink && project.client_id ? (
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
      label: "Status",
      value: (
        <ActiveStatusLabel label={DEV_PROJECT_STATUS_LABELS[project.status]} />
      ),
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
      label: "Repository",
      value: <DevProjectExternalLink href={project.repo_url} label={project.repo_url ?? ""} />,
    },
    {
      label: "Staging",
      value: (
        <DevProjectExternalLink
          href={project.staging_url}
          label={project.staging_url ?? ""}
        />
      ),
    },
    {
      label: "Production",
      value: (
        <DevProjectExternalLink
          href={project.production_url}
          label={project.production_url ?? ""}
        />
      ),
    },
    {
      label: "Created",
      value: format(new Date(project.created_at), "MMM d, yyyy"),
    },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <ProfileCardHeader eyebrow="Project profile" title={project.project_name}>
        {project.description?.trim() ? (
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">{project.description}</p>
        ) : null}
      </ProfileCardHeader>

      <div className="grid gap-px bg-border sm:grid-cols-2">
        {details.map((item) => (
          <div
            key={item.label}
            className="bg-card px-4 py-3 sm:px-5 sm:last:odd:col-span-2"
          >
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              {item.label}
            </p>
            <div className="mt-1 text-sm text-foreground">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
