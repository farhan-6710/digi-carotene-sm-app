import type { LeadActivityStatus } from "@/features/crm/types/activityTypes";

export function isLeadActivityOpen(status: LeadActivityStatus): boolean {
  return status !== "completed";
}
