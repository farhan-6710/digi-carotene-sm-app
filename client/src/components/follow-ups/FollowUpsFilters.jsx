import { DatePicker } from "@/components/shared/DatePicker";
import { FilterField } from "@/components/shared/FilterField";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { FOLLOW_UPS_ORDER_OPTIONS } from "@/constants/follow-ups/followUps";

// The search above the to-do list, with the order and the day behind "Filter". day: null is today.
// onClear: sets both back
export function FollowUpsFilters({ search, onSearchChange, order, onOrderChange, day, onDayChange, onClear }) {
  return (
    <TableFilters
      activeCount={(order === "urgent" ? 0 : 1) + (day ? 1 : 0)}
      onClear={onClear}
      search={<TableSearchInput value={search} onChange={onSearchChange} placeholder="Search leads and notes" />}
    >
      <FilterSelect
        label="Sort by"
        value={order}
        options={FOLLOW_UPS_ORDER_OPTIONS}
        onChange={onOrderChange}
        defaultValue="urgent"
      />
      <FilterField label="Date" onClear={day ? () => onDayChange("") : undefined}>
        <DatePicker value={day ?? ""} onChange={onDayChange} placeholder="Today" isActive={Boolean(day)} />
      </FilterField>
    </TableFilters>
  );
}
