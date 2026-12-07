import { useEffect, useState } from "react";

import type { ContentApprovalField, ContentFormValues } from "@/features/production-planner/types/contentCard";
import type { ProductionPlanContentCardProps } from "@/features/production-planner/types/contentActions";
import type { ProductionPlanApprovalStatus } from "@/features/production-planner/types/types";
import {
  areAllContentApprovalsApproved,
  getOverallApprovalStatus,
} from "@/features/production-planner/utils/contentApprovalUtils";
import { buildContentPayload, contentToFormValues } from "@/features/production-planner/utils/contentFormUtils";

/** Edit state and save / approve / shoot / duplicate / delete actions for one content card. */
export function useContentCard(props: ProductionPlanContentCardProps) {
  const { content, isDraft = false, lockDetails = false, canEditShootCompleted = false, onSave } = props;
  const [isEditing, setIsEditing] = useState(isDraft);
  const [values, setValues] = useState<ContentFormValues>(() => contentToFormValues(content));
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [pendingShootCompleted, setPendingShootCompleted] = useState<boolean | null>(null);

  // Follow saved changes (e.g. from the lightbox or a reload) while the card is not being edited.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resync form with the saved content
    if (!isEditing) setValues(contentToFormValues(content));
  }, [content, isEditing]);

  const editingDetails = isEditing && !lockDetails;
  const resetForm = () => setValues(contentToFormValues(content));
  const setField = <K extends keyof ContentFormValues>(field: K, value: ContentFormValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }));
  const save = (next: ContentFormValues) =>
    onSave(content.id, buildContentPayload(content, next, { editingDetails, canEditShootCompleted }));

  /** Runs one save-like action; `onError` restores the form. */
  const guarded = async (task: () => Promise<void>, onError?: () => void) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await task();
    } catch {
      onError?.();
    } finally {
      setIsSaving(false);
    }
  };

  const allApprovalsDone = areAllContentApprovalsApproved(
    values.managerApproval,
    values.shootInchargeApproval,
    values.clientApproval,
  );

  return {
    values,
    setField,
    isEditing,
    editingDetails,
    isSaving,
    allApprovalsDone,
    overallStatus: getOverallApprovalStatus(values.managerApproval, values.shootInchargeApproval, values.clientApproval),
    canToggleShootCompleted: canEditShootCompleted && allApprovalsDone && !isDraft && !content.moved_to_post_id,
    startEdit: () => setIsEditing(true),
    cancel: () => {
      if (isDraft) return props.onDiscard?.();
      resetForm();
      setIsEditing(false);
    },
    saveEdits: () => {
      if (!lockDetails && !values.itemName.trim()) return;
      void guarded(
        async () => {
          await save(values);
          setIsEditing(false);
        },
        () => !isDraft && resetForm(),
      );
    },
    /** Approval changes save at once unless the card is being edited. */
    changeApproval: (field: ContentApprovalField, status: ProductionPlanApprovalStatus) => {
      const next = { ...values, [field]: status };
      setValues(next);
      if (isEditing || isDraft) return;
      void guarded(() => save(next), resetForm);
    },
    pendingShootCompleted,
    requestShootCompleted: (checked: boolean) => setPendingShootCompleted(checked),
    closeShootConfirm: () => setPendingShootCompleted(null),
    confirmShootCompleted: () => {
      if (pendingShootCompleted === null) return;
      const next = { ...values, shootCompleted: pendingShootCompleted };
      void guarded(
        async () => {
          if (!isEditing) await save(next);
          setValues(next);
          setPendingShootCompleted(null);
        },
        () => setField("shootCompleted", content.shoot_completed),
      );
    },
    duplicate: () => void guarded(() => props.onDuplicate(content)),
    isDeleteOpen,
    setIsDeleteOpen,
    confirmDelete: () =>
      guarded(async () => {
        await props.onDelete(content.id);
        setIsDeleteOpen(false);
      }),
  };
}
