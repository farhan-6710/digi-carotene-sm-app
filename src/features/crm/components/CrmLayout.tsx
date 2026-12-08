import { useState } from "react";
import { Outlet } from "react-router";

import { CrmPageHeader } from "@/features/crm/components/CrmPageHeader";
import { CrmHeaderSlotContext } from "@/features/crm/providers/crmHeaderSlotContext";

/** Shared CRM workspace: header and tabs stay put, the active section renders below. */
export function CrmLayout() {
  const [actionsSlot, setActionsSlot] = useState<HTMLDivElement | null>(null);

  return (
    <CrmHeaderSlotContext.Provider value={actionsSlot}>
      <div className="w-full min-w-0 space-y-6">
        <CrmPageHeader actionsRef={setActionsSlot} />
        <Outlet />
      </div>
    </CrmHeaderSlotContext.Provider>
  );
}
