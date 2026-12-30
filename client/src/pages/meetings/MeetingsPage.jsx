import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { MeetingForms } from "@/components/meetings/MeetingForms";
import { MeetingsFilters } from "@/components/meetings/MeetingsFilters";
import { MeetingsTableRow } from "@/components/meetings/MeetingsTableRow";
import { PageLayout } from "@/components/layout/PageLayout";
import { DataTable } from "@/components/shared/DataTable";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { ServerTablePagination } from "@/components/shared/ServerTablePagination";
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
import { useDebouncedValue } from "@/hooks/shared/useDebouncedValue";
import { usePermission } from "@/hooks/shared/usePermission";
import { useServerPage } from "@/hooks/shared/useServerPage";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchLeadMeetings } from "@/services/meetings/leadMeetingsService";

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

  // Fetch one page of the meetings using the lead meetings API
  const searchedText = useDebouncedValue(search.trim());
  const memberId = person === "me" ? teamMemberId : person;
  const { page, setPage } = useServerPage(`${when} ${person} ${searchedText}`);
  const filters = { when, person: person === "all" ? undefined : memberId, search: searchedText };
  const meetingsQuery = useQuery({
    queryKey: QUERY_KEYS.LEAD_MEETINGS(filters, page),
    queryFn: () => fetchLeadMeetings({ ...filters, page }),
    // The numbers and the page buttons stay in place while another page loads
    placeholderData: keepPreviousData,
  });
  // The rows show the name of the host
  const isLoading = meetingsQuery.isPending || meetingsQuery.isPlaceholderData || members.isLoading;
  const meetings = meetingsQuery.data?.rows ?? [];
  const views = MEETINGS_WHEN_OPTIONS.map((item) => ({
    ...item,
    count: meetingsQuery.data?.counts[item.id],
  }));

  const planMeeting = () => setOpened({ form: "add" });
  const isFiltered = Boolean(searchedText) || person !== "all";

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
            count={isLoading ? undefined : meetingsQuery.data?.total}
            actions={
              <MeetingsFilters person={person} onPersonChange={setPerson} search={search} onSearchChange={setSearch} />
            }
            gridClass={MEETINGS_TABLE.gridClass}
            columns={MEETINGS_TABLE.columns}
            isLoading={isLoading}
            isEmpty={meetings.length === 0}
            emptyPicture={isFiltered ? "nothing-found" : MEETINGS_TEXTS[when].emptyPicture}
            emptyMessage={isFiltered ? "No meetings match. Change the search or the filter." : MEETINGS_TEXTS[when].empty}
            footer={
              meetingsQuery.data?.page_count > 1 ? <ServerTablePagination list={meetingsQuery.data} onPageChange={setPage} /> : undefined
            }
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
