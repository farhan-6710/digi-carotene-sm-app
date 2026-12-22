import { createContext, useContext } from "react";

export const CrmConfigContext = createContext(null);

export function useCrmConfig() {
  const context = useContext(CrmConfigContext);
  if (!context) {
    throw new Error("useCrmConfig must be used within CrmConfigProvider.");
  }
  return context;
}
