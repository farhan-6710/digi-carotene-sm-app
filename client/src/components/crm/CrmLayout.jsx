import { useState } from "react";
import { Outlet } from "react-router";

import { CrmPageHeader } from "@/components/crm/CrmPageHeader";
import { CrmHeaderActionsContext } from "@/providers/crmHeaderActionsContext";

/** Shared CRM workspace: header and tabs stay put, the active section renders below. */
export function CrmLayout() {
  const [actionsSlot, setActionsSlot] = useState(null);

  return (
    <CrmHeaderActionsContext.Provider value={actionsSlot}>
      <div className="w-full min-w-0 space-y-6">
        <CrmPageHeader actionsRef={setActionsSlot} />
        <Outlet />
      </div>
    </CrmHeaderActionsContext.Provider>
  );
}
