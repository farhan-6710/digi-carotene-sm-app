import { FollowUpsTableRow } from "@/components/follow-ups/FollowUpsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import {
  FOLLOW_UPS_GRID_CLASS,
  FOLLOW_UPS_OWNER_GRID_CLASS,
  FOLLOW_UPS_TITLES,
} from "@/constants/follow-ups/followUps";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { formatIstDate } from "@/utils/leads/leadFormats";

// Who to contact on a day. show: only this kind of work, or "". day: null is today. filters: what stands above the table.
// showsOwner: with a column for the owner, in the list of everyone
export function FollowUpsTable({ rows, show, day, filters, isFiltered, isLoading, showsOwner, onOpen }) {
  const members = useCrmMembers();
  const isTableLoading = isLoading || (showsOwner && members.isLoading);
  const gridClass = showsOwner ? FOLLOW_UPS_OWNER_GRID_CLASS : FOLLOW_UPS_GRID_CLASS;
  const dayText = day ? `on ${formatIstDate(`${day}T12:00:00+05:30`)}` : "today";

  return (
    <DataTable
      title={show && !day ? FOLLOW_UPS_TITLES[show] : `To do ${dayText}`}
      count={isTableLoading ? undefined : rows.length}
      actions={filters}
      gridClass={gridClass}
      columns={[
        { label: "Lead" },
        { label: "Date" },
        { label: "Note" },
        ...(showsOwner ? [{ label: "Owner" }] : []),
        { label: "Actions", align: "right" },
      ]}
      isLoading={isTableLoading}
      isEmpty={rows.length === 0}
      emptyPicture={isFiltered ? "nothing-found" : "all-caught-up"}
      emptyMessage={
        isFiltered ? "Nothing matches. Change the search or the filters." : `All caught up. Nothing to do ${dayText}.`
      }
    >
      {rows.map((row) => (
        <FollowUpsTableRow
          key={row.id}
          row={row}
          ownerName={showsOwner ? members.memberName(row.ownerId) : null}
          gridClass={gridClass}
          onOpen={onOpen}
        />
      ))}
    </DataTable>
  );
}
