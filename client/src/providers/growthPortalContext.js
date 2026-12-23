import { createContext } from "react";

import {
  teamGrowthBasePath,
} from "@/constants/growth/shared/navigation";

export const GrowthPortalContext = createContext({
  basePath: teamGrowthBasePath,
  canManageAccounts: true,
});
