import { MeetingsTableRow } from "@/components/meetings/MeetingsTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { ServerTablePagination } from "@/components/shared/ServerTablePagination";
import { MEETINGS_TABLE, MEETINGS_TEXTS } from "@/constants/meetings/meetings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { usePermission } from "@/hooks/shared/usePermission";

// One page of the meetings. list: the answer of the server, undefined until it is loaded. when: which meetings.
// filters: what stands above the table
export function MeetingsTable({ list, when, filters, isFiltered, isLoading, onPageChange, onPlan, onOpen }) {
  const members = useCrmMembers();
  const canPlan = usePermission().can("leads.update");
  const meetings = list?.rows ?? [];
  const texts = MEETINGS_TEXTS[when];
  // The rows show the name of the host
  const isTableLoading = isLoading || members.isLoading;
  const offersToPlan = canPlan && when === "upcoming" && !isFiltered;

  return (
    <DataTable
      title={texts.title}
      count={isTableLoading ? undefined : list?.total}
      toolbar={filters}
      gridClass={MEETINGS_TABLE.gridClass}
      columns={MEETINGS_TABLE.columns}
      isLoading={isTableLoading}
      isEmpty={meetings.length === 0}
      emptyPicture={isFiltered ? "nothing-found" : texts.emptyPicture}
      emptyMessage={isFiltered ? "No meetings match. Change the search or the filter." : texts.empty}
      emptyAction={offersToPlan ? { label: "Plan meeting", onClick: onPlan } : undefined}
      footer={list?.page_count > 1 ? <ServerTablePagination list={list} onPageChange={onPageChange} /> : undefined}
    >
      {meetings.map((meeting) => (
        <MeetingsTableRow
          key={meeting.id}
          meeting={meeting}
          leaderName={members.memberName(meeting.owner_id)}
          onOpen={onOpen}
        />
      ))}
    </DataTable>
  );
}
