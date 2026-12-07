import { shootBookingStatusFilterOptions } from "@/features/shoot-bookings/constants/shootBookings";
import type { ShootBookingStatusFilterProps } from "@/features/shoot-bookings/types/components";
import type { ShootBookingStatusFilter as StatusFilter } from "@/features/shoot-bookings/types/types";
import { ComboBox } from "@/shared/components/ComboBox";

export function ShootBookingStatusFilter({
  value,
  onChange,
  disabled = false,
}: ShootBookingStatusFilterProps) {
  return (
    <div className="w-full sm:w-[220px]">
      <ComboBox
        value={value}
        onChange={(next) => {
          if (next) {
            onChange(next as StatusFilter);
          }
        }}
        options={shootBookingStatusFilterOptions}
        disabled={disabled}
        placeholder="Filter by status"
        listTitle="Filter by status"
        emptyMessage="No statuses available."
        mode="value"
      />
    </div>
  );
}
