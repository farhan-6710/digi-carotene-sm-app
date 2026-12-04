import type { PostDateTimeValue } from "@/features/posts-management/types/types";
import { toPickerValue, quickPickValue } from "@/features/crm/utils/leadFollowUpPickUtils";

export function isValidUrl(text: string): boolean {
  try {
    const url = new URL(text.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** "none" → null, "60" → 60. */
export function reminderFromKey(key: string): number | null {
  return key === "none" || key === "" ? null : Number(key);
}

/** Tomorrow 11:00–11:30 AM IST. */
export function defaultMeetingSlot(): { from: PostDateTimeValue | null; to: PostDateTimeValue | null } {
  const from = toPickerValue(quickPickValue("tomorrow"));
  return { from, to: from ? { ...from, time: "11:30 AM" } : null };
}
