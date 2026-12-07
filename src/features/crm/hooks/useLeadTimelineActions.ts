import { useState } from "react";

import type { LeadTimelineEntry } from "@/features/crm/types/timelineTypes";
import { deleteLeadAttachment } from "@/services/crm/leadAttachmentsService";
import { deleteLeadCall } from "@/services/crm/leadCallsService";
import { deleteLeadMeeting } from "@/services/crm/leadMeetingsService";
import { deleteLeadTask } from "@/services/crm/leadTasksService";
import { deleteLeadFollowUp } from "@/services/crm/leadFollowUpsService";
import { deleteLeadNote, updateLeadNote } from "@/services/crm/leadNotesService";
import { showToast } from "@/shared/utils/showToast";

function deleteEntryRow(entry: LeadTimelineEntry): Promise<void> {
  if (entry.kind === "note") return deleteLeadNote(entry.refId);
  if (entry.kind === "call") return deleteLeadCall(entry.refId);
  if (entry.kind === "meeting") return deleteLeadMeeting(entry.refId);
  if (entry.kind === "task") return deleteLeadTask(entry.refId);
  if (entry.kind === "follow_up") return deleteLeadFollowUp(entry.refId);
  if (entry.kind === "attachment") return deleteLeadAttachment(entry.refId);
  return Promise.reject(new Error("System entries cannot be deleted."));
}

/** Edit / delete timeline entries (delete always goes through a confirmation). */
export function useLeadTimelineActions(reload: () => Promise<void>) {
  const [pendingDelete, setPendingDelete] = useState<LeadTimelineEntry | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const editNote = async (noteId: string, body: string): Promise<boolean> => {
    setIsSaving(true);
    try {
      await updateLeadNote(noteId, body);
      showToast("success", "Note updated.");
      await reload();
      return true;
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to update note.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setIsSaving(true);
    try {
      await deleteEntryRow(pendingDelete);
      showToast("success", `${pendingDelete.title.split(" · ")[0]} deleted.`);
      setPendingDelete(null);
      await reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete.");
    } finally {
      setIsSaving(false);
    }
  };

  return { pendingDelete, setPendingDelete, confirmDelete, editNote, isSaving };
}
