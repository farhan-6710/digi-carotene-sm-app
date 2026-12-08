import { TEAM_WORK_SHEET_TAB_LABELS } from "@/features/team-dashboard/constants/teamWorkSheet";
import type { TeamWorkSheetTabBarProps } from "@/features/team-dashboard/types/components";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

export function TeamWorkSheetTabBar({ tabs, value, onChange }: TeamWorkSheetTabBarProps) {
  const items = tabs.map((tab) => ({ id: tab, label: TEAM_WORK_SHEET_TAB_LABELS[tab] }));
  return <SegmentedControl label="Work sheet" items={items} value={value} onChange={onChange} size="sm" />;
}
