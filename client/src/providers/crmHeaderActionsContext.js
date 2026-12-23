import { createContext, useContext } from "react";

// The place in the CRM header where the open page puts its buttons, such as Add lead and Export
export const CrmHeaderActionsContext = createContext(null);

export function useCrmHeaderActions() {
  return useContext(CrmHeaderActionsContext);
}
