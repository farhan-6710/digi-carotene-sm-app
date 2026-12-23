import { format } from "date-fns";
import { Link } from "react-router";

import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { StatusLabel } from "@/components/shared/StatusLabel";

// The details of a project of the kind "other": client, team, dates and status
export function OtherProjectProfileCard({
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
      value: <StatusLabel label={project.is_active ? "Active" : "Inactive"} isOn={project.is_active} />,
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
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      {project.description?.trim() ? (
        <p className="border-b px-4 py-4 whitespace-pre-wrap text-muted-foreground sm:px-5">{project.description}</p>
      ) : null}

      <div className="grid gap-px bg-border sm:grid-cols-2">
        {details.map((item) => (
          <div
            key={item.label}
            className="bg-card px-4 py-3 sm:px-5 sm:last:odd:col-span-2"
          >
            <p className="text-xs font-medium text-muted-foreground">
              {item.label}
            </p>
            <div className="mt-1 text-sm text-foreground">{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
