import { FolderKanban } from "lucide-react";
import { useCallback, useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { ProjectSelectProps } from "@/features/posts-management/types/postDialog";
import { getProjectDisplayLabel } from "@/features/sm-projects/utils/projectFormUtils";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";
import { mergeOptionsByValue } from "@/shared/utils/mergeOptionsByValue";
import { ComboBox } from "@/shared/components/ComboBox";

export function ProjectSelect({
  id,
  value,
  onChange,
  disabled = false,
  preload = false,
  selectedLabel,
}: ProjectSelectProps) {
  const { teamRole, teamMemberId } = useAuth();
  const loadProjects = useCallback(
    () => fetchProjectsScoped(teamRole, teamMemberId),
    [teamRole, teamMemberId],
  );

  const { items: projects, isLoading, handleOpenChange } = useLazyEntityList(
    loadProjects,
    { preload },
  );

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
      id={id}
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
      onOpenChange={handleOpenChange}
    />
  );
}
