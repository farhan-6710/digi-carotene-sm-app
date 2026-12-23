import { useContext } from "react";

import { ProductionPlanLightboxContext } from "@/providers/productionPlanLightboxContext";

// Which content is open at full screen
export function useProductionPlanLightbox() {
  const context = useContext(ProductionPlanLightboxContext);
  if (!context) {
    throw new Error(
      "useProductionPlanLightbox must be used within ProductionPlanLightboxProvider",
    );
  }
  return context;
}
