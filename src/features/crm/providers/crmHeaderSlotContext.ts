import { createContext, useContext } from "react";

/** DOM node in the CRM header where the active section renders its actions (Add lead, Export…). */
export const CrmHeaderSlotContext = createContext<HTMLElement | null>(null);

export function useCrmHeaderSlot(): HTMLElement | null {
  return useContext(CrmHeaderSlotContext);
}
