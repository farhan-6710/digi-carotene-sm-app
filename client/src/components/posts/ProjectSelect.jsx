import { FolderKanban } from "lucide-react";
import { useMemo } from "react";

import { getProjectDisplayLabel } from "@/utils/projects/projectFormUtils";
import { fetchProjects } from "@/services/projects/projectsService";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { mergeOptionsByValue } from "@/utils/shared/mergeOptionsByValue";
import { ComboBox } from "@/components/shared/ComboBox";

// Picks one of the user's own social media projects, for a post
export function ProjectSelect({ value, onChange, disabled = false, selectedLabel }) {
  const { items: projects, isLoading, onOpenChange } = usePickerOptions(QUERY_KEYS.SM_PROJECTS, fetchProjects);

  const options = useMemo(() => {
    const seedOptions = value
      ? [
          {
            value,
            label: selectedLabel?.trim() || "Selected project",
            icon: <FolderKanban className="size-3.5 opacity-70" />,
          },
        ]
      : [];

    const fetchedOptions = projects.map((project) => ({
      value: project.id,
      label: getProjectDisplayLabel(project),
      icon: <FolderKanban className="size-3.5 opacity-70" />,
    }));

    return mergeOptionsByValue(seedOptions, fetchedOptions);
  }, [projects, selectedLabel, value]);

  return (
    <ComboBox
      value={value}
      onChange={(projectId) => {
        const label =
          options.find((option) => option.value === projectId)?.label ?? "";
        onChange(projectId, label);
      }}
      options={options}
      isLoading={isLoading}
      disabled={disabled}
      listTitle="Select social media project"
      emptyMessage="No social media projects found. Create a project first."
      noMatchMessage="No matching social media projects found."
      placeholder="Select a social media project"
      mode="value"
      onOpenChange={onOpenChange}
    />
  );
}
