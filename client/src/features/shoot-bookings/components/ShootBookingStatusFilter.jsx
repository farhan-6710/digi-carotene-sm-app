import { shootBookingStatusFilterOptions } from "@/features/shoot-bookings/constants/shootBookings";
import { ComboBox } from "@/shared/components/ComboBox";

export function ShootBookingStatusFilter({
  value,
  onChange,
  disabled = false,
}) {
  return (
    <div className="w-full sm:w-[220px]">
      <ComboBox
        value={value}
        onChange={(next) => {
          if (next) {
            onChange(next);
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
