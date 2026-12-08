import { CrmChips } from "@/features/crm/components/CrmChips";
import { SCOPE_ALL, SCOPE_ME, TODAY_TABS } from "@/features/crm/constants/today";
import type { TodayPageProps } from "@/features/crm/types/todayTypes";
import { ComboBox } from "@/shared/components/ComboBox";
import { DatePicker } from "@/shared/components/DatePicker";

const SCOPE_OPTIONS = [
  { value: SCOPE_ME, label: "My leads" },
  { value: SCOPE_ALL, label: "Everyone" },
];

export function TodayToolbar({ today }: TodayPageProps) {
  const isMember = today.scope !== SCOPE_ME && today.scope !== SCOPE_ALL;

  return (
    <div className="space-y-3">
      <CrmChips label="View" options={TODAY_TABS} value={today.tab} onChange={today.setTab} />
      <div className="flex flex-wrap items-center gap-2">
        {today.canViewAll ? (
          <>
            <CrmChips label="Whose leads" options={SCOPE_OPTIONS} value={today.scope} onChange={today.setScope} />
            <div className="w-52">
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
          <div className="w-56">
            <DatePicker
              value={today.date ?? ""}
              onChange={(value) => today.setDate(value || null)}
              placeholder="What's due on…"
              clearable
              onClear={() => today.setDate(null)}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
