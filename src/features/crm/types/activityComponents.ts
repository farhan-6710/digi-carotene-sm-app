import type { CrmSheetActivity } from "@/features/crm/types/activityTypes";

export type CrmActivitiesSheetListProps = {
  onNavigate: () => void;
};

export type CrmActivitySheetGroupProps = {
  label: string;
  count: number;
  expanded: boolean;
  onToggle: () => void;
  items: CrmSheetActivity[];
  emptyMessage: string;
  onNavigate: () => void;
};

export type CrmActivitySheetRowProps = {
  activity: CrmSheetActivity;
  onNavigate: () => void;
};
