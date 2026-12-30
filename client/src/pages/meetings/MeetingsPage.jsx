import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { MeetingForms } from "@/components/meetings/MeetingForms";
import { MeetingsTableRow } from "@/components/meetings/MeetingsTableRow";
import { PageLayout } from "@/components/layout/PageLayout";
import { DataTable } from "@/components/shared/DataTable";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { PermissionButton } from "@/components/shared/PermissionButton";
import {
  MEETINGS_PERSON_PARAM,
  MEETINGS_TABLE,
  MEETINGS_TEXTS,
  MEETINGS_WHEN_OPTIONS,
  MEETINGS_WHEN_PARAM,
} from "@/constants/meetings/meetings";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchLeadMeetings } from "@/services/meetings/leadMeetingsService";
import { istDateString } from "@/utils/leads/istDate";
import { isMeetingOf, meetingsOfView } from "@/utils/meetings/meetings";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const VIEWS = MEETINGS_WHEN_OPTIONS.map((item) => item.id);

// Every meeting with a lead: what comes next, which ones still need a result, and what is done
export function MeetingsPage() {
  const { teamMemberId } = useAuth();
  const canPlan = usePermission().can("leads.update");
  const members = useCrmMembers();
  const [when, setWhen] = useUrlParam(MEETINGS_WHEN_PARAM, "upcoming", VIEWS);
  const [person, setPerson] = useUrlParam(MEETINGS_PERSON_PARAM, "all"); // all, me or the id of a member
  const [search, setSearch] = useState("");
  const [opened, setOpened] = useState(null);

  // Fetch the meetings using the lead meetings API
  const meetingsQuery = useQuery({ queryKey: QUERY_KEYS.LEAD_MEETINGS, queryFn: fetchLeadMeetings });
  const isLoading = meetingsQuery.isPending || members.isLoading; // the rows show the name of the host
  const memberId = person === "me" ? teamMemberId : person;
  const matching = (meetingsQuery.data ?? []).filter(
    (meeting) =>
      (person === "all" || isMeetingOf(meeting, memberId)) &&
      matchesTableSearch(search, [meeting.title, meeting.lead?.name, meeting.description]),
  );
  const today = istDateString();
  const meetings = meetingsOfView(matching, when, today);
  const views = MEETINGS_WHEN_OPTIONS.map((item) => ({
    ...item,
    count: meetingsQuery.data ? meetingsOfView(matching, item.id, today).length : undefined,
  }));

  const planMeeting = () => setOpened({ form: "add" });
  const isFiltered = Boolean(search) || person !== "all";
  const people = [
    { value: "all", label: "Everyone" },
    { value: "me", label: "Me" },
    ...members.memberOptions.filter((option) => option.value !== teamMemberId),
  ];

  return (
    <PageLayout
      heading="Meetings"
      description="See the meetings with your leads, and note how they went."
      error={meetingsQuery.error?.message ?? members.error}
      onRetry={() => {
        void meetingsQuery.refetch();
        void members.reload();
      }}
      actions={
        <PermissionButton permission="leads.update" variant="accent" type="button" onClick={planMeeting}>
          <Plus aria-hidden="true" />
          Plan meeting
        </PermissionButton>
      }
      dialog={<MeetingForms opened={opened} onClose={() => setOpened(null)} />}
      controls={meetingsQuery.isLoadingError ? null : <ViewSwitch label="Meeting status" items={views} value={when} onChange={setWhen} />}
    >
      {meetingsQuery.isLoadingError ? null : (
        <FadeInOnChange tab={when}>
          <DataTable
            title={MEETINGS_TEXTS[when].title}
            count={isLoading ? undefined : meetings.length}
            actions={
              <TableFilters
                activeCount={person === "all" ? 0 : 1}
                search={<TableSearchInput value={search} onChange={setSearch} placeholder="Search meetings" />}
              >
                <FilterSelect label="Host or attendee" value={person} options={people} onChange={setPerson} isActive={person !== "all"} />
              </TableFilters>
            }
            gridClass={MEETINGS_TABLE.gridClass}
            columns={MEETINGS_TABLE.columns}
            isLoading={isLoading}
            isEmpty={meetings.length === 0}
            emptyPicture={isFiltered ? "nothing-found" : MEETINGS_TEXTS[when].emptyPicture}
            emptyMessage={isFiltered ? "No meetings match. Change the search or the filter." : MEETINGS_TEXTS[when].empty}
            emptyAction={isFiltered || when !== "upcoming" || !canPlan ? undefined : { label: "Plan meeting", onClick: planMeeting }}
          >
            {meetings.map((meeting) => (
              <MeetingsTableRow
                key={meeting.id}
                meeting={meeting}
                leaderName={members.memberName(meeting.owner_id)}
                onOpen={setOpened}
              />
            ))}
          </DataTable>
        </FadeInOnChange>
      )}
    </PageLayout>
  );
}
