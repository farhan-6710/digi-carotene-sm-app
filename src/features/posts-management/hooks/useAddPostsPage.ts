import { useCallback, useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { statusOptions } from "@/features/posts-management/constants/postsManagement";
import { useAddPostsEntry } from "@/features/posts-management/hooks/useAddPostsEntry";
import type { PostDraftDay, PostFormValues } from "@/features/posts-management/types/postForm";
import { bumpScheduleDay, isDraftReady, seedValuesFromDate } from "@/features/posts-management/utils/postDraftDayUtils";
import { createDraftDay } from "@/features/posts-management/utils/postFormUtils";
import { validatePostForm } from "@/features/posts-management/utils/postFormPayloadUtils";
import { draftDaysSavedToast, planPostSaves } from "@/features/posts-management/utils/postSavePlanUtils";
import { runPostSaveSteps } from "@/services/posts/postSaveService";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { useAsyncAction } from "@/shared/hooks/useAsyncAction";

export function useAddPostsPage() {
  const navigate = useNavigate();
  const { teamRole, teamMemberId } = useAuth();
  const { entryDate, prefillProject, lockProject, backPath, backLabel } = useAddPostsEntry();
  const [drafts, setDrafts] = useState<PostDraftDay[]>(() => {
    const prefillDate = entryDate ?? new Date();
    return [createDraftDay(seedValuesFromDate(prefillDate, prefillProject))];
  });
  const [activeDayId, setActiveDayId] = useState(() => drafts[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const { run, isRunning: isSaving } = useAsyncAction(setError);
  const [removeDayId, setRemoveDayId] = useState<string | null>(null);

  const activeDraft = drafts.find((draft) => draft.id === activeDayId) ?? drafts[0];
  const selectedProjectName = activeDraft?.values.projectName.trim() ?? "";
  const pageHeading = selectedProjectName ? `Add Posts for ${selectedProjectName}` : "Add posts";
  const pageDescription = selectedProjectName
    ? `Create and schedule posts for ${selectedProjectName}.`
    : "Create and schedule multiple posts in one go.";
  const addDay = useCallback(() => {
    const source = drafts.find((draft) => draft.id === activeDayId) ?? drafts[drafts.length - 1];
    const next = createDraftDay(bumpScheduleDay(source.values));
    setDrafts((current) => [...current, next]);
    setActiveDayId(next.id);
  }, [activeDayId, drafts]);

  const confirmRemoveDay = useCallback(() => {
    if (!removeDayId || drafts.length <= 1) {
      setRemoveDayId(null);
      return;
    }

    setDrafts((current) => {
      const next = current.filter((draft) => draft.id !== removeDayId);
      if (activeDayId === removeDayId) {
        setActiveDayId(next[0]?.id ?? "");
      }
      return next;
    });
    setRemoveDayId(null);
  }, [activeDayId, drafts.length, removeDayId]);

  const patchActiveValues = useCallback(
    (patch: Partial<PostFormValues>) => {
      setDrafts((current) =>
        current.map((draft) =>
          draft.id === activeDayId
            ? { ...draft, values: { ...draft.values, ...patch } }
            : draft,
        ),
      );
    },
    [activeDayId],
  );

  const saveAll = useCallback(async () => {
    if (drafts.length === 0) return;
    for (const draft of drafts) {
      const validationError = validatePostForm(draft.values);
      if (validationError) {
        setError(`Day form: ${validationError}`);
        return;
      }
    }
    const saved = await run(
      async () => {
        const projects = await fetchProjectsScoped(teamRole, teamMemberId);
        const plan = planPostSaves(
          drafts.map((draft) => draft.values),
          { projects, teamRole, teamMemberId, isEditing: false },
        );
        if (!plan.ok) throw new Error(plan.error);
        const { created, requested } = await runPostSaveSteps(plan.value, teamMemberId);
        return draftDaysSavedToast(created, requested);
      },
      { errorMessage: "Failed to create posts." },
    );
    if (saved) navigate(backPath);
  }, [backPath, drafts, navigate, run, teamMemberId, teamRole]);

  const canSave = drafts.every((draft) => isDraftReady(draft.values));

  return {
    drafts,
    activeDayId,
    activeDraft,
    pageHeading,
    pageDescription,
    statusOptions,
    isSaving,
    error,
    removeDayId,
    setRemoveDayId,
    selectDay: setActiveDayId,
    addDay,
    confirmRemoveDay,
    patchActiveValues,
    saveAll,
    canSave,
    backPath,
    backLabel,
    lockProject,
  };
}
