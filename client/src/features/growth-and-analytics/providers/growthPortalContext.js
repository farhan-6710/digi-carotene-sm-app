import { createContext } from "react";

import {
  teamGrowthBasePath,
} from "@/features/growth-and-analytics/constants/shared/navigation";

export const GrowthPortalContext = createContext({
  basePath: teamGrowthBasePath,
  canManageAccounts: true,
});
