import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { statusOptions } from "@/features/posts-management/constants/postsManagement";
import type { PostFormValues, UsePostDialogOptions } from "@/features/posts-management/types/postForm";
import type { ActiveSlot, SlotClient } from "@/features/posts-management/types/postCalendarSlots";
import type { Post } from "@/features/posts-management/types/types";
import { getDayLabel } from "@/features/posts-management/utils/calendarUtils";
import { buildAddFormValues, buildEditFormValues, emptyPostFormValues } from "@/features/posts-management/utils/postFormUtils";
import { validatePostForm } from "@/features/posts-management/utils/postFormPayloadUtils";
import { APPROVAL_SENT_MESSAGE, planPostSaves } from "@/features/posts-management/utils/postSavePlanUtils";
import { postToSlotClient } from "@/features/posts-management/utils/postsSlots";
import { deletePost, updatePost } from "@/services/posts/postMutationsService";
import { runPostSaveSteps } from "@/services/posts/postSaveService";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { useFormDialogState } from "@/shared/hooks/useFormDialogState";

/** Add / edit / delete one post from the calendar, a day list or a project page. */
export function usePostDialog({ slots, reload, setError }: UsePostDialogOptions) {
  const { teamRole, teamMemberId } = useAuth();
  const [activeSlot, setActiveSlot] = useState<ActiveSlot | null>(null);
  const clearSlot = useCallback(() => setActiveSlot(null), []);
  const form = useFormDialogState<PostFormValues>({
    emptyValues: emptyPostFormValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save this post.",
    deleteErrorMessage: "Failed to delete this post.",
    onReset: clearSlot,
  });
  const { values, setValues, editingId, runSave, runRemove, openAdd, openEdit } = form;

  const openAddDialog = useCallback(
    (year: number, month: number, date: number) => {
      openAdd(buildAddFormValues(year, month, date));
      setActiveSlot({ year, month, date, day: getDayLabel(year, month, date) });
    },
    [openAdd],
  );

  const openEditAt = useCallback((slot: ActiveSlot, postId: string, client: SlotClient) => {
    openEdit(postId, buildEditFormValues(client, slot.year, slot.month, slot.date));
    setActiveSlot(slot);
  }, [openEdit]);

  const openEditDialog = useCallback(
    (year: number, month: number, date: number, postId: string) => {
      const slot = slots.find((entry) => entry.year === year && entry.month === month && entry.date === date);
      const client = slot?.clients.find((entry) => entry.id === postId);
      if (!client) return;
      openEditAt({ year, month, date, day: slot?.day ?? getDayLabel(year, month, date) }, postId, client);
    },
    [openEditAt, slots],
  );

  const openEditDialogFromPost = useCallback(
    (post: Post) => {
      const [year, month, day] = post.to_be_posted_date.split("-").map(Number);
      if (!year || !month || !day) return;
      openEditAt({ year, month, date: day, day: getDayLabel(year, month, day) }, post.id, postToSlotClient(post));
    },
    [openEditAt],
  );

  const savePost = useCallback(async () => {
    if (!activeSlot) return;
    const validationError = validatePostForm(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    await runSave(async () => {
      const projects = await fetchProjectsScoped(teamRole, teamMemberId);
      const plan = planPostSaves([values], { projects, teamRole, teamMemberId, isEditing: editingId !== null });
      if (!plan.ok) throw new Error(plan.error);
      const label = values.postTitle.trim() || "Post";
      if (editingId) {
        await updatePost(editingId, plan.value[0].payload);
        return `"${label}" updated successfully.`;
      }
      const { requested } = await runPostSaveSteps(plan.value, teamMemberId);
      return requested > 0 ? { type: "info", message: APPROVAL_SENT_MESSAGE } : `"${label}" added successfully.`;
    });
  }, [activeSlot, editingId, runSave, setError, teamMemberId, teamRole, values]);

  const removePost = useCallback(
    () =>
      runRemove(async (postId) => {
        await deletePost(postId);
        return "Post removed successfully.";
      }),
    [runRemove],
  );

  const patchValues = useCallback(
    (patch: Partial<PostFormValues>) => setValues((current) => ({ ...current, ...patch })),
    [setValues],
  );

  return {
    statusOptions,
    openAddDialog,
    openEditDialog,
    openEditDialogFromPost,
    dialog: {
      open: form.isOpen,
      onOpenChange: form.handleOpenChange,
      isEditing: editingId !== null,
      isSaving: form.isSaving,
      statusOptions,
      values,
      patchValues,
      onSave: savePost,
      onDelete: editingId ? removePost : undefined,
    },
  };
}
