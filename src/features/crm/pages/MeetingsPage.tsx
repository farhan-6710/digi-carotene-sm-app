import { CalendarDays } from "lucide-react";

import { CrmChips } from "@/features/crm/components/CrmChips";
import { CrmTabsNav } from "@/features/crm/components/CrmTabsNav";
import { MeetingDayList } from "@/features/crm/components/MeetingDayList";
import { MEETINGS_WHEN_OPTIONS } from "@/features/crm/constants/meetings";
import { SKELETON_MEETING_DAY } from "@/features/crm/constants/skeletons";
import { useMeetingsPage } from "@/features/crm/hooks/useMeetingsPage";
import { Phantom } from "@/shared/components/Phantom";
import { PageShell } from "@/shared/components/PageShell";
import { Switch } from "@/shared/ui/switch";

export function MeetingsPage() {
  const page = useMeetingsPage();

  return (
    <PageShell
      heading="Meetings"
      description="Calls and meetings booked on your leads. Book one from the lead page."
      error={page.error}
      onRetry={() => void page.reload()}
    >
      <CrmTabsNav />
      <div className="flex flex-wrap items-center gap-4">
        <CrmChips label="When" options={MEETINGS_WHEN_OPTIONS} value={page.when} onChange={page.setWhen} />
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={page.onlyMine} onCheckedChange={page.setOnlyMine} />
          Only mine
        </label>
      </div>
      {page.isLoading ? (
        <Phantom>
          <MeetingDayList day={SKELETON_MEETING_DAY} memberName={() => "Owner name"} />
        </Phantom>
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
    </PageShell>
  );
}
