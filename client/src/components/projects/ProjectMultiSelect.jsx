import { useMemo } from "react";

import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";
import { fetchDevProjectsScoped } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsScoped } from "@/services/projects/otherProjectsService";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { useLazyEntityList } from "@/hooks/shared/useLazyEntityList";
import { MultiSelect } from "@/components/shared/MultiSelect";

export function ProjectMultiSelect({
  value,
  onChange,
  disabled = false,
  excludeProjectIds = [],
  placeholder = "Select projects",
  preload = false,
}) {
  const {
    items: smProjects,
    isLoading: smLoading,
    handleOpenChange: onSmOpen,
  } = useLazyEntityList(fetchProjectsScoped, { preload });
  const {
    items: devProjects,
    isLoading: devLoading,
    handleOpenChange: onDevOpen,
  } = useLazyEntityList(fetchDevProjectsScoped, { preload });
  const {
    items: otherProjects,
    isLoading: otherLoading,
    handleOpenChange: onOtherOpen,
  } = useLazyEntityList(fetchOtherProjectsScoped, { preload });

  const options = useMemo(() => {
    const smOptions = smProjects
      .filter((project) => project.is_active)
      .map((project) => ({
        value: encodeProjectKey("sm", project.id),
        label: getProjectDisplayLabel(project),
        group: "Social media projects",
      }));

    const devOptions = devProjects
      .filter((project) => project.is_active)
      .map((project) => ({
        value: encodeProjectKey("dev", project.id),
        label: `${project.project_name}${
          project.clients?.client_name
            ? ` (${project.clients.client_name})`
            : ""
        }`,
        group: "Development projects",
      }));

    const otherOptions = otherProjects
      .filter((project) => project.is_active)
      .map((project) => ({
        value: encodeProjectKey("other", project.id),
        label: `${project.project_name}${
          project.clients?.client_name
            ? ` (${project.clients.client_name})`
            : ""
        }`,
        group: "Other projects",
      }));

    return [...smOptions, ...devOptions, ...otherOptions];
  }, [devProjects, otherProjects, smProjects]);

  return (
    <MultiSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={smLoading || devLoading || otherLoading}
      disabled={disabled}
      placeholder={placeholder}
      emptyMessage="No projects left to assign."
      excludeValues={excludeProjectIds}
      onOpenChange={(nextOpen) => {
        onSmOpen(nextOpen);
        onDevOpen(nextOpen);
        onOtherOpen(nextOpen);
      }}
    />
  );
}
