import { useCallback, useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  getProjectAssociatedMemberIds,
  getProjectClientId,
  toTaskProjectPeopleSource,
} from "@/features/tasks-management/utils/taskProjectPeopleUtils";
import { parseProjectKey } from "@/features/sm-projects/utils/projectKindUtils";
import { fetchDevProjectsScoped } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsScoped } from "@/services/projects/otherProjectsService";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

/** Scoped project lists + people scope for the selected project key. */
export function useTaskDialogProjects(projectKey: string, open: boolean) {
  const { teamRole, teamMemberId } = useAuth();

  const loadSm = useCallback(
    () => fetchProjectsScoped(teamRole, teamMemberId),
    [teamMemberId, teamRole],
  );
  const loadDev = useCallback(
    () => fetchDevProjectsScoped(teamRole, teamMemberId),
    [teamMemberId, teamRole],
  );
  const loadOther = useCallback(
    () => fetchOtherProjectsScoped(teamRole, teamMemberId),
    [teamMemberId, teamRole],
  );

  const { items: smProjects } = useLazyEntityList(loadSm, { preload: open });
  const { items: devProjects } = useLazyEntityList(loadDev, { preload: open });
  const { items: otherProjects } = useLazyEntityList(loadOther, {
    preload: open,
  });

  const selectedProject = useMemo(() => {
    const parsed = parseProjectKey(projectKey);
    if (!parsed) return null;
    if (parsed.kind === "sm") {
      const project = smProjects.find((row) => row.id === parsed.id);
      return project ? toTaskProjectPeopleSource(project) : null;
    }
    if (parsed.kind === "dev") {
      const project = devProjects.find((row) => row.id === parsed.id);
      return project ? toTaskProjectPeopleSource(project) : null;
    }
    const project = otherProjects.find((row) => row.id === parsed.id);
    return project ? toTaskProjectPeopleSource(project) : null;
  }, [devProjects, otherProjects, smProjects, projectKey]);

  const projectMemberIds = useMemo(
    () =>
      selectedProject
        ? getProjectAssociatedMemberIds(selectedProject)
        : null,
    [selectedProject],
  );

  const projectClientId = selectedProject
    ? getProjectClientId(selectedProject)
    : null;

  return { projectMemberIds, projectClientId };
}
