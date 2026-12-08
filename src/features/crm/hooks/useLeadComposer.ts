import { useCallback, useState } from "react";

import type { CreateLeadMeetingInput, CreateLeadTaskInput } from "@/features/crm/types/activityInputTypes";
import type { LeadLogCallInput } from "@/features/crm/types/leadFlowTypes";
import { istNow } from "@/features/crm/utils/istDateUtils";
import { createLeadCall } from "@/services/crm/leadCallsService";
import { createLeadMeeting } from "@/services/crm/leadMeetingsService";
import { createLeadTask } from "@/services/crm/leadTasksService";
import { createLeadNote } from "@/services/crm/leadNotesService";
import { PHP_DISABLED_MESSAGE } from "@/shared/constants/phpDisabled";
import { showToast } from "@/shared/utils/showToast";

/** Note / Log call / Schedule meeting / Task from the timeline composer (E6-S3, E4-S3). */
export function useLeadComposer(leadId: string, reload: () => Promise<void>) {
  const [isSaving, setIsSaving] = useState(false);

  const run = useCallback(
    async (job: () => Promise<string>): Promise<boolean> => {
      setIsSaving(true);
      try {
        showToast("success", await job());
        await reload();
        return true;
      } catch (err) {
        showToast("error", err instanceof Error ? err.message : "Could not save.");
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [reload],
  );

  const addNote = (body: string) =>
    run(async () => {
      await createLeadNote(leadId, body);
      return "Note added.";
    });

  const logCall = (input: LeadLogCallInput) =>
    run(async () => {
      const now = istNow();
      await createLeadCall(leadId, {
        title: input.title,
        description: input.note || null,
        status: "completed",
        startDate: now.date,
        startTime: now.time,
        durationMinutes: input.durationMinutes,
        ownerId: input.ownerId,
        outcome: input.outcome,
      });
      return "Call logged.";
    });

  const scheduleMeeting = (input: CreateLeadMeetingInput) =>
    run(async () => {
      await createLeadMeeting(leadId, input);
      // Invite emails were sent by PHP, which is disabled for now.
      if (input.attendeeIds?.length) showToast("info", `${PHP_DISABLED_MESSAGE} No invite sent.`);
      return "Meeting scheduled.";
    });

  const addTask = (input: CreateLeadTaskInput) =>
    run(async () => {
      await createLeadTask(leadId, input);
      return "Task added.";
    });

  return { isSaving, addNote, logCall, scheduleMeeting, addTask };
}
