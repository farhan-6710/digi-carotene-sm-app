import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { SCOPE_ALL, SCOPE_ME, FOLLOW_UPS_SCOPE_TABS, FOLLOW_UPS_TABS } from "@/constants/crm/followUps";
import { ComboBox } from "@/components/shared/ComboBox";
import { DatePicker } from "@/components/shared/DatePicker";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";

// Switches between to-do, recent activity and all activities, and picks whose leads and which day to show
export function FollowUpsToolbar({ tab, onTabChange, canViewAll, scope, onScopeChange, date, onDateChange }) {
  const members = useCrmMembers();
  const isMember = scope !== SCOPE_ME && scope !== SCOPE_ALL;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <ViewSwitch label="View" items={FOLLOW_UPS_TABS} value={tab} onChange={onTabChange} />
      <div className="flex flex-wrap items-center gap-2">
        {canViewAll && tab !== "all" ? (
          <>
            <ViewSwitch
              label="Whose leads"
              items={FOLLOW_UPS_SCOPE_TABS}
              value={isMember ? "" : scope}
              onChange={onScopeChange}
            />
            <div className="w-44">
              <ComboBox
                mode="value"
                value={isMember ? scope : ""}
                onChange={(id) => onScopeChange(id || SCOPE_ME)}
                options={members.ownerOptions}
                isLoading={members.isLoading}
                placeholder="One person"
                listTitle="Team member"
              />
            </div>
          </>
        ) : null}
        {tab === "todo" ? (
          <div className="w-48">
            <DatePicker
              value={date ?? ""}
              onChange={(value) => onDateChange(value || null)}
              placeholder="Plan another day…"
              clearable
              onClear={() => onDateChange(null)}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
