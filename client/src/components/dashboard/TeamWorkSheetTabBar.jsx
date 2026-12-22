import { TEAM_WORK_SHEET_TAB_LABELS } from "@/constants/dashboard/teamWorkSheet";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

export function TeamWorkSheetTabBar({ tabs, value, onChange }) {
  const items = tabs.map((tab) => ({ id: tab, label: TEAM_WORK_SHEET_TAB_LABELS[tab] }));
  return <SegmentedControl label="Work sheet" items={items} value={value} onChange={onChange} size="sm" />;
}
