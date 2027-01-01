import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { MeetingForms } from "@/components/meetings/MeetingForms";
import { MeetingsFilters } from "@/components/meetings/MeetingsFilters";
import { MeetingsTable } from "@/components/meetings/MeetingsTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { MEETINGS_PERSON_PARAM, MEETINGS_WHEN_OPTIONS, MEETINGS_WHEN_PARAM } from "@/constants/meetings/meetings";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { useDebouncedValue } from "@/hooks/shared/useDebouncedValue";
import { useServerPage } from "@/hooks/shared/useServerPage";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchLeadMeetings } from "@/services/meetings/leadMeetingsService";

const VIEWS = MEETINGS_WHEN_OPTIONS.map((item) => item.id);

// Every meeting with a lead: what comes next, which ones still need a result, and what is done
export function MeetingsPage() {
  const { teamMemberId } = useAuth();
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
  const views = MEETINGS_WHEN_OPTIONS.map((item) => ({
    ...item,
    count: meetingsQuery.data?.counts[item.id],
  }));

  const planMeeting = () => setOpened({ form: "add" });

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
        <PermissionButton permission="leads.update" variant="primary" type="button" onClick={planMeeting}>
          <Plus aria-hidden="true" />
          Plan meeting
        </PermissionButton>
      }
      dialog={<MeetingForms opened={opened} onClose={() => setOpened(null)} />}
      controls={meetingsQuery.isLoadingError ? null : <ViewSwitch label="Meeting status" items={views} value={when} onChange={setWhen} />}
    >
      {meetingsQuery.isLoadingError ? null : (
        <FadeInOnChange tab={when}>
          <MeetingsTable
            list={meetingsQuery.data}
            when={when}
            filters={
              <MeetingsFilters person={person} onPersonChange={setPerson} search={search} onSearchChange={setSearch} />
            }
            isFiltered={Boolean(searchedText) || person !== "all"}
            isLoading={meetingsQuery.isPending || meetingsQuery.isPlaceholderData}
            onPageChange={setPage}
            onPlan={planMeeting}
            onOpen={setOpened}
          />
        </FadeInOnChange>
      )}
    </PageLayout>
  );
}
