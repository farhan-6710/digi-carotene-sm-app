import { useLocation } from "react-router";

import { CRM_TABS } from "@/features/crm/constants/navigation";
import type { CrmPageHeaderProps } from "@/features/crm/types/components";
import { UnderlineTabs } from "@/shared/components/UnderlineTabs";

/** CRM title, the active section's one-line purpose, section actions, and the underline tab bar. */
export function CrmPageHeader({ actionsRef }: CrmPageHeaderProps) {
  const { pathname } = useLocation();
  const active = CRM_TABS.find((tab) => pathname.startsWith(tab.to));

  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">CRM</h1>
          {active ? <p className="mt-1 text-sm text-muted-foreground">{active.description}</p> : null}
        </div>
        <div ref={actionsRef} className="flex flex-wrap items-center gap-2 empty:hidden" />
      </div>
      <UnderlineTabs
        label="CRM sections"
        items={CRM_TABS.map(({ label, to, Icon }) => ({ id: to, label, to, icon: Icon }))}
        activeId={active?.to}
      />
    </header>
  );
}
