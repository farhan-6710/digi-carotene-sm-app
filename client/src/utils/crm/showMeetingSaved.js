import { showToast } from "@/utils/shared/showToast";

// Says that a meeting is saved, and what happened to the invites of its attendees
export function showMeetingSaved(hasAttendees, { invites_sent, invites_failed, invite_error }) {
  if (!hasAttendees) {
    showToast("success", "Meeting scheduled.");
    return;
  }
  if (invites_failed > 0 && invites_sent === 0) {
    showToast("error", `Meeting saved, but the invite email failed: ${invite_error}`);
    return;
  }
  if (invites_failed > 0) {
    const total = invites_sent + invites_failed;
    showToast("error", `Meeting saved, but ${invites_failed} of ${total} invites failed: ${invite_error}`);
    return;
  }
  showToast("success", `Meeting scheduled. Invite sent to ${invites_sent} attendee${invites_sent === 1 ? "" : "s"}.`);
}
