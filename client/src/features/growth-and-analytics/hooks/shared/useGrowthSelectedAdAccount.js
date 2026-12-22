import { useContext } from "react";

import { GrowthSelectedAdAccountContext } from "@/features/growth-and-analytics/providers/growthSelectedAdAccountContext";

export function useGrowthSelectedAdAccount() {
  const context = useContext(GrowthSelectedAdAccountContext);
  if (!context) {
    throw new Error(
      "useGrowthSelectedAdAccount must be used within GrowthSelectedAdAccountProvider",
    );
  }
  return context;
}
