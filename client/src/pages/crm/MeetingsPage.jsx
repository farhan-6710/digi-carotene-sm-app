import { useQuery } from "@tanstack/react-query";
import { CalendarDays } from "lucide-react";
import { useSearchParams } from "react-router";

import { MeetingDayList } from "@/components/crm/MeetingDayList";
import { PageLayout } from "@/components/layout/PageLayout";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { Switch } from "@/components/ui/switch";
import { MEETINGS_MINE_PARAM, MEETINGS_WHEN_OPTIONS, MEETINGS_WHEN_PARAM } from "@/constants/crm/meetings";
import { SKELETON_MEETING_DAY } from "@/constants/crm/skeletons";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { fetchLeadMeetings } from "@/services/crm/leadActivitiesService";
import { istDateString } from "@/utils/crm/istDateUtils";
import { meetingDays } from "@/utils/crm/meetingUtils";

// Every meeting with a lead, by day. The address keeps what is picked
export function MeetingsPage() {
  const { teamMemberId } = useAuth();
  const { memberName } = useCrmMembers();
  const [params, setParams] = useSearchParams();
  const when = params.get(MEETINGS_WHEN_PARAM) === "past" ? "past" : "upcoming";
  const onlyMine = params.get(MEETINGS_MINE_PARAM) === "1";

  // Fetch the meetings using the lead meetings API
  const meetingsQuery = useQuery({ queryKey: QUERY_KEYS.LEAD_MEETINGS, queryFn: fetchLeadMeetings });
  const days = meetingDays(meetingsQuery.data ?? [], when, onlyMine ? teamMemberId : null, istDateString());

  // Keep only what differs from the default in the address
  const changeView = (nextWhen, nextOnlyMine) =>
    setParams(
      {
        ...(nextWhen === "past" && { [MEETINGS_WHEN_PARAM]: "past" }),
        ...(nextOnlyMine && { [MEETINGS_MINE_PARAM]: "1" }),
      },
      { replace: true },
    );

  return (
    <PageLayout
      heading="Meetings"
      description="Calls and meetings booked on your leads."
      error={meetingsQuery.error?.message}
      onRetry={() => void meetingsQuery.refetch()}
    >
      <div className="flex flex-wrap items-center gap-4">
        <ViewSwitch
          label="When"
          items={MEETINGS_WHEN_OPTIONS}
          value={when}
          onChange={(value) => changeView(value, onlyMine)}
        />
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={onlyMine} onCheckedChange={(checked) => changeView(when, checked)} />
          Only mine
        </label>
      </div>
      {meetingsQuery.isPending ? (
        <LoadingSkeleton>
          <MeetingDayList day={SKELETON_MEETING_DAY} memberName={() => "Owner name"} />
        </LoadingSkeleton>
      ) : null}
      {meetingsQuery.data && days.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <CalendarDays className="size-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">{when === "upcoming" ? "Nothing booked yet" : "No past meetings"}</p>
          <p className="text-sm text-muted-foreground">Meetings scheduled on a lead show up here.</p>
        </div>
      ) : null}
      {days.map((day) => (
        <MeetingDayList key={day.date} day={day} memberName={memberName} />
      ))}
    </PageLayout>
  );
}
