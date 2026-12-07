import type { SlotClient, Slot, Week } from "@/features/posts-management/types/postCalendarSlots";
import type { StatusKey } from "@/features/posts-management/types/types";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import type { DateRange } from "react-day-picker";
import type { PostStatusSelectId } from "@/features/posts-management/constants/postStatusSelect";
import type { KeyboardEvent } from "react";

export type PostsWeekDayCellProps = {
  year: number;
  month: number;
  dateNumber: number;
  slot: Slot | undefined;
  isSelected: boolean;
  statusColors: Record<StatusKey, string>;
  statusText: Record<StatusKey, string>;
  onOpenDay: () => void;
  onOpenPost: (postId: string) => void;
};

export type PostsDaysListTableProps = {
  year: number;
  month: number;
  isLoading: boolean;
  listDateRange?: DateRange;
  getSlot: (
    year: number,
    month: number,
    date: number,
  ) => Slot | undefined;
};

export type PostsManagementFiltersBarProps = {
  projects: ProjectListItem[];
  selectedClientIds: string[];
  selectedProjectIds: string[];
  statusFilter: PostStatusSelectId;
  onClientChange: (clientIds: string[]) => void;
  onProjectChange: (projectIds: string[]) => void;
  onStatusChange: (
    status: PostStatusSelectId,
  ) => void;
  listView: boolean;
  listDateRange: {
    isPickerOpen: boolean;
    onPickerOpenChange: (open: boolean) => void;
    pickerRange: DateRange | undefined;
    rangeButtonLabel: string;
    isDateRangeActive: boolean;
    onPickerRangeChange: (
      range: DateRange | undefined,
    ) => void;
    onApplyDateRange: () => void;
    onClearDateRange: () => void;
    onPickerKeyDown: (event: KeyboardEvent) => void;
    pickerError: string | null;
  };
};

export type PostsDaysListStatusMixItem = {
  status: StatusKey;
  count: number;
};

export type PostsDaysListTableRowProps = {
  dateLabel: string;
  dayLabel: string;
  postCount: number;
  statusMix: PostsDaysListStatusMixItem[];
  href: string;
};

export type PostsCalendarViewToggleProps = {
  listView: boolean;
  onListViewChange: (listView: boolean) => void;
};

export type PostsManagementWeeksTableProps = {
  year: number;
  month: number;
  weeks: Week[];
  selectedDate: Date;
  getSlot: (
    year: number,
    month: number,
    date: number,
  ) => Slot | undefined;
  onOpenDay: (year: number, month: number, date: number) => void;
  onOpenPost: (postId: string) => void;
  statusColors: Record<StatusKey, string>;
  statusText: Record<StatusKey, string>;
};

export type PostsCalendarToolbarProps = {
  listView: boolean;
  onListViewChange: (listView: boolean) => void;
  year: number;
  month: number;
  onMonthSelect: (date: Date) => void;
};

export type PostsWeekDayPostChipProps = Pick<PostsWeekDayCellProps, "statusColors" | "statusText" | "onOpenPost"> & {
  client: SlotClient;
};
