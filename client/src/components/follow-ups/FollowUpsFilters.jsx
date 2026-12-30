import { DatePicker } from "@/components/shared/DatePicker";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { FOLLOW_UPS_ORDER_OPTIONS } from "@/constants/follow-ups/followUps";

// The search above the to-do list, with the order and the day behind "Filter". day: null is today
export function FollowUpsFilters({ search, onSearchChange, order, onOrderChange, day, onDayChange }) {
  return (
    <TableFilters
      activeCount={(order === "urgent" ? 0 : 1) + (day ? 1 : 0)}
      search={<TableSearchInput value={search} onChange={onSearchChange} placeholder="Search leads and notes" />}
    >
      <FilterSelect
        label="Sort by"
        value={order}
        options={FOLLOW_UPS_ORDER_OPTIONS}
        onChange={onOrderChange}
        isActive={order !== "urgent"}
      />
      <DatePicker
        label="Date"
        value={day ?? ""}
        onChange={onDayChange}
        placeholder="Today"
        clearable
        onClear={() => onDayChange("")}
      />
    </TableFilters>
  );
}
