import { CalendarDays } from "lucide-react";

import { CrmSection } from "@/components/crm/CrmSection";
import { MeetingDayList } from "@/components/crm/MeetingDayList";
import { MEETINGS_WHEN_OPTIONS } from "@/constants/crm/meetings";
import { SKELETON_MEETING_DAY } from "@/constants/crm/skeletons";
import { useMeetingsPage } from "@/hooks/crm/useMeetingsPage";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { Switch } from "@/components/ui/switch";

export function MeetingsPage() {
  const page = useMeetingsPage();

  return (
    <CrmSection
      error={page.error}
      onRetry={() => void page.reload()}
    >
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl label="When" items={MEETINGS_WHEN_OPTIONS} value={page.when} onChange={page.setWhen} />
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={page.onlyMine} onCheckedChange={page.setOnlyMine} />
          Only mine
        </label>
      </div>
      {page.isLoading ? (
        <LoadingSkeleton>
          <MeetingDayList day={SKELETON_MEETING_DAY} memberName={() => "Owner name"} />
        </LoadingSkeleton>
      ) : null}
      {!page.isLoading && !page.error && page.days.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <CalendarDays className="size-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">{page.when === "upcoming" ? "Nothing booked yet" : "No past meetings"}</p>
          <p className="text-sm text-muted-foreground">Meetings scheduled on a lead show up here.</p>
        </div>
      ) : null}
      {page.isLoading ? null : page.days.map((day) => (
        <MeetingDayList key={day.date} day={day} memberName={page.memberName} />
      ))}
    </CrmSection>
  );
}
