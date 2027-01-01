import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";

// The search above the meetings, and whose meetings to show. person: "all", "me" or the id of a member
export function MeetingsFilters({ person, onPersonChange, search, onSearchChange }) {
  const { teamMemberId } = useAuth();
  const { memberOptions } = useCrmMembers();
  const people = [
    { value: "all", label: "Everyone" },
    { value: "me", label: "Me" },
    ...memberOptions.filter((option) => option.value !== teamMemberId),
  ];

  return (
    <TableFilters
      activeCount={person === "all" ? 0 : 1}
      onClear={() => onPersonChange("all")}
      search={<TableSearchInput value={search} onChange={onSearchChange} placeholder="Search meetings" />}
    >
      <FilterSelect
        label="Host or attendee"
        value={person}
        options={people}
        onChange={onPersonChange}
        defaultValue="all"
      />
    </TableFilters>
  );
}
