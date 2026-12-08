import { CrmSegmentedControl } from "@/features/crm/components/CrmSegmentedControl";
import { SCOPE_ALL, SCOPE_ME, TODAY_SCOPE_TABS, TODAY_TABS } from "@/features/crm/constants/today";
import type { TodayPageProps } from "@/features/crm/types/todayTypes";
import { ComboBox } from "@/shared/components/ComboBox";
import { DatePicker } from "@/shared/components/DatePicker";

/** View switch on the left; whose leads and which day on the right. */
export function TodayToolbar({ today }: TodayPageProps) {
  const isMember = today.scope !== SCOPE_ME && today.scope !== SCOPE_ALL;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <CrmSegmentedControl label="View" items={TODAY_TABS} value={today.tab} onChange={today.setTab} />
      <div className="flex flex-wrap items-center gap-2">
        {today.canViewAll ? (
          <>
            <CrmSegmentedControl
              label="Whose leads"
              items={TODAY_SCOPE_TABS}
              value={isMember ? "" : today.scope}
              onChange={today.setScope}
            />
            <div className="w-44">
              <ComboBox
                mode="value"
                value={isMember ? today.scope : ""}
                onChange={(id) => today.setScope(id || SCOPE_ME)}
                options={today.members.ownerOptions}
                isLoading={today.members.isLoading}
                placeholder="One person"
                listTitle="Team member"
              />
            </div>
          </>
        ) : null}
        {today.tab === "todo" ? (
          <div className="w-48">
            <DatePicker
              value={today.date ?? ""}
              onChange={(value) => today.setDate(value || null)}
              placeholder="Plan another day…"
              clearable
              onClear={() => today.setDate(null)}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
