import type { SettingsTabNavProps } from "@/features/settings/types/components";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

export function SettingsTabNav({ tabs, activeTab, onTabChange }: SettingsTabNavProps) {
  if (tabs.length < 2) return null;
  return <SegmentedControl label="Settings sections" items={tabs} value={activeTab} onChange={onTabChange} />;
}
