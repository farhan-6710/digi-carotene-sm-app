import { createContext, useContext } from "react";

/** DOM node in the CRM header where the active section renders its actions (Add lead, Export…). */
export const CrmHeaderSlotContext = createContext(null);

export function useCrmHeaderSlot() {
  return useContext(CrmHeaderSlotContext);
}
