import { SegmentedControl } from "@/shared/components/SegmentedControl";

export function SettingsTabNav({ tabs, activeTab, onTabChange }) {
  if (tabs.length < 2) return null;
  return <SegmentedControl label="Settings sections" items={tabs} value={activeTab} onChange={onTabChange} />;
}
