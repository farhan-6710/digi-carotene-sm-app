import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { encodeProjectKey } from "@/utils/projects/projectKindUtils";
import { fetchDevProjects } from "@/services/projects/devProjectsService";
import { fetchOtherProjects } from "@/services/projects/otherProjectsService";
import { fetchProjects } from "@/services/projects/projectsService";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { MultiSelect } from "@/components/shared/MultiSelect";

// The active projects of one kind, under their own heading in the list
function toOptions(kind, group, projects) {
  return projects
    .filter((project) => project.is_active)
    .map((project) => ({ value: encodeProjectKey(kind, project.id), label: getProjectDisplayLabel(project), group }));
}

// Picks projects of all three kinds. The value of an option holds its kind and id
export function ProjectMultiSelect({
  value,
  onChange,
  disabled = false,
  excludeProjectIds = [],
  placeholder = "Select projects",
}) {
  const smProjects = usePickerOptions(QUERY_KEYS.SM_PROJECTS, fetchProjects);
  const devProjects = usePickerOptions(QUERY_KEYS.DEV_PROJECTS, fetchDevProjects);
  const otherProjects = usePickerOptions(QUERY_KEYS.OTHER_PROJECTS, fetchOtherProjects);

  const options = [
    ...toOptions("sm", "Social media projects", smProjects.items),
    ...toOptions("dev", "Development projects", devProjects.items),
    ...toOptions("other", "Other projects", otherProjects.items),
  ];

  return (
    <MultiSelect
      value={value}
      onChange={onChange}
      options={options}
      isLoading={smProjects.isLoading || devProjects.isLoading || otherProjects.isLoading}
      disabled={disabled}
      placeholder={placeholder}
      emptyMessage="No projects left to assign."
      excludeValues={excludeProjectIds}
      onOpenChange={(isOpen) => {
        smProjects.onOpenChange(isOpen);
        devProjects.onOpenChange(isOpen);
        otherProjects.onOpenChange(isOpen);
      }}
    />
  );
}
