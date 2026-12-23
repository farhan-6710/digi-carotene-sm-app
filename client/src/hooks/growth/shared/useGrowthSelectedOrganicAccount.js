import { useContext } from "react";

import { GrowthSelectedOrganicAccountContext } from "@/providers/growthSelectedOrganicAccountContext";

// The Instagram and Facebook accounts and the chosen one
export function useGrowthSelectedOrganicAccount() {
  const context = useContext(GrowthSelectedOrganicAccountContext);
  if (!context) {
    throw new Error(
      "useGrowthSelectedOrganicAccount must be used within GrowthSelectedOrganicAccountProvider",
    );
  }
  return context;
}
