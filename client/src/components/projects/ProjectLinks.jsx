import { EmptyCell } from "@/components/shared/EmptyCell";
import { SocialProfileLinks } from "@/components/shared/SocialProfileLinks";
import { DEV_PROJECT_LINK_FIELDS } from "@/constants/projects/devProjectLinkFields";
import { toExternalUrl } from "@/utils/shared/externalUrl";

// The links of a project: its social profiles, or the sites of a development project
export function ProjectLinks({ project }) {
  if ("socials" in project) return <SocialProfileLinks socials={project.socials} />;

  const links = DEV_PROJECT_LINK_FIELDS.filter(({ column }) => project[column]?.trim());
  if (links.length === 0) return <EmptyCell />;

  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      {links.map(({ column, label }) => (
        <a
          key={column}
          href={toExternalUrl(project[column])}
          target="_blank"
          rel="noopener noreferrer"
          title={project[column]}
          className="relative touch-area text-primary hover:underline"
        >
          {label}
        </a>
      ))}
    </div>
  );
}
