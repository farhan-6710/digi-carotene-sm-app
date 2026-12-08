import { useCallback } from "react";
import { useSearchParams } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { MEETINGS_MINE_PARAM, MEETINGS_WHEN_PARAM } from "@/features/crm/constants/meetings";
import { useCrmMembers } from "@/features/crm/hooks/useCrmMembers";
import type { MeetingsWhen } from "@/features/crm/types/meetingsTypes";
import type { MyDayMeeting } from "@/features/crm/types/timelineTypes";
import { istDateString } from "@/features/crm/utils/istDateUtils";
import { meetingDays } from "@/features/crm/utils/meetingUtils";
import { fetchCrmMeetings } from "@/services/crm/crmMeetingsService";
import { useFetch } from "@/shared/hooks/useFetch";

const EMPTY: MyDayMeeting[] = [];

export function useMeetingsPage() {
  const { teamMemberId } = useAuth();
  const members = useCrmMembers();
  const [params, setParams] = useSearchParams();
  const load = useCallback(() => fetchCrmMeetings(), []);
  const query = useFetch(load, EMPTY);
  const when: MeetingsWhen = params.get(MEETINGS_WHEN_PARAM) === "past" ? "past" : "upcoming";
  const onlyMine = params.get(MEETINGS_MINE_PARAM) === "1";

  const setParam = (key: string, value: string | null) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  return {
    ...query,
    days: meetingDays(query.data, when, onlyMine ? teamMemberId : null, istDateString()),
    memberName: members.memberName,
    when,
    setWhen: (value: MeetingsWhen) => setParam(MEETINGS_WHEN_PARAM, value === "past" ? value : null),
    onlyMine,
    setOnlyMine: (value: boolean) => setParam(MEETINGS_MINE_PARAM, value ? "1" : null),
  };
}
