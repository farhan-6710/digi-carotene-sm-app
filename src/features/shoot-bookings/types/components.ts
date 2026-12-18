import type { ReactNode } from "react";

import type {
  ShootBooking,
  ShootBookingStatus,
  ShootBookingStatusFilter,
  ShootBusySlot,
  ShootEditValues,
  ShootSlotFormValues,
  ShootSlotSelection,
  ShootStatusChange,
} from "@/features/shoot-bookings/types/types";

export type ShootTimeGridProps = {
  label: string;
  times: string[];
  selected: string;
  onSelect: (time: string) => void;
  emptyMessage: string;
  disabled?: boolean;
};

/** Calendar + start/end grids shared by the client booking dialog and the team edit dialog. */
export type ShootSlotPickerProps = {
  values: ShootSlotSelection;
  onFieldChange: (field: keyof ShootSlotSelection, value: string) => void;
  startOptions: string[];
  endOptions: string[];
  busy: ShootBusySlot[];
  isLoadingSlots: boolean;
  slotsError: string;
  disabled: boolean;
};

export type ShootSlotDialogProps = Omit<
  ShootSlotPickerProps,
  "values" | "disabled" | "onFieldChange"
> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: ShootSlotFormValues;
  onFieldChange: (field: keyof ShootSlotFormValues, value: string) => void;
  planOptions: { value: string; label: string }[];
  isSaving: boolean;
  onConfirm: () => void;
};

export type ShootEditDialogProps = Omit<ShootSlotPickerProps, "values" | "disabled" | "onFieldChange"> & {
  booking: ShootBooking | null;
  /** False once the shoot has started, is completed or is cancelled: only the notes can change. */
  canEditTime: boolean;
  values: ShootEditValues;
  onFieldChange: (field: keyof ShootEditValues, value: string) => void;
  onOpenChange: (open: boolean) => void;
  isSaving: boolean;
  onConfirm: () => void;
};

export type ShootBookingStatusBadgeProps = {
  status: ShootBookingStatus;
};

export type ShootBookingsTableProps = {
  title: string;
  description: string;
  bookings: ShootBooking[];
  isLoading: boolean;
  emptyMessage: string;
  /** Team view adds the client column. */
  showClient?: boolean;
  /** Team view can mark a booking completed. */
  canComplete?: boolean;
  canCancel?: boolean;
  /** Team view (admin, manager) can edit and delete any booking. */
  onEdit?: (booking: ShootBooking) => void;
  onDelete?: (booking: ShootBooking) => void;
  onStatusChange: (change: ShootStatusChange) => void;
  filters?: ReactNode;
};

export type ShootBookingActionsProps = {
  booking: ShootBooking;
  hasStarted: boolean;
  canComplete: boolean;
  canCancel: boolean;
  onEdit?: (booking: ShootBooking) => void;
  onDelete?: (booking: ShootBooking) => void;
  onStatusChange: (change: ShootStatusChange) => void;
};

export type ShootBookingStatusFilterProps = {
  value: ShootBookingStatusFilter;
  onChange: (value: ShootBookingStatusFilter) => void;
  disabled?: boolean;
};

export type ShootDeleteConfirmModalProps = {
  booking: ShootBooking | null;
  onOpenChange: (open: boolean) => void;
  isDeleting: boolean;
  onConfirm: () => void | Promise<void>;
};

export type ShootStatusConfirmModalProps = {
  pending: ShootStatusChange | null;
  onOpenChange: (open: boolean) => void;
  isSaving: boolean;
  onConfirm: () => void | Promise<void>;
};
