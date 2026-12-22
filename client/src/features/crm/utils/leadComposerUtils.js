import { toPickerValue, quickPickValue } from "@/features/crm/utils/leadFollowUpPickUtils";

export function isValidUrl(text) {
  try {
    const url = new URL(text.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Tomorrow 11:00–11:30 AM IST. */
export function defaultMeetingSlot() {
  const from = toPickerValue(quickPickValue("tomorrow"));
  return { from, to: from ? { ...from, time: "11:30 AM" } : null };
}
