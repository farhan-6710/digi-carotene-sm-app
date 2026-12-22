import { beforeEach, expect, test, vi } from "vitest";

import { showMeetingSaved } from "@/utils/crm/showMeetingSaved";
import { showToast } from "@/utils/shared/showToast";

vi.mock("@/utils/shared/showToast", () => ({ showToast: vi.fn() }));
beforeEach(() => showToast.mockClear());

const answer = (invites_sent, invites_failed, invite_error = null) => ({ invites_sent, invites_failed, invite_error });

test.each([
  ["without attendees says nothing about invites", false, answer(0, 0), "success", "Meeting scheduled."],
  ["with one invite", true, answer(1, 0), "success", "Meeting scheduled. Invite sent to 1 attendee."],
  ["with attendees who have no address", true, answer(0, 0), "success", "Meeting scheduled. Invite sent to 0 attendees."],
  ["when every invite failed", true, answer(0, 2, "No key."), "error", "Meeting saved, but the invite email failed: No key."],
  ["when some invites failed", true, answer(2, 1, "Refused."), "error", "Meeting saved, but 1 of 3 invites failed: Refused."],
])("a saved meeting %s", (_when, hasAttendees, invites, type, text) => {
  showMeetingSaved(hasAttendees, invites);
  expect(showToast.mock.calls).toEqual([[type, text]]);
});
