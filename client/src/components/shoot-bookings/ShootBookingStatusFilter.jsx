import { FilterSelect } from "@/components/shared/FilterSelect";
import { shootBookingStatusFilterOptions } from "@/constants/shoot-bookings/shootBookings";

// Shows the shoots with one status, or all
export function ShootBookingStatusFilter({ value, onChange, disabled = false }) {
  return (
    <FilterSelect
      label="Status"
      value={value}
      onChange={onChange}
      options={shootBookingStatusFilterOptions}
      isActive={value !== "all"}
      disabled={disabled}
    />
  );
}
