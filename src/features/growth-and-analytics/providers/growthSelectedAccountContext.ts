import type { OrganicAccount } from "@/features/growth-and-analytics/types/accounts";

import { createContext } from "react";

import type { InstagramProfile } from "@/features/growth-and-analytics/types/content";

export type GrowthSelectedAccountContextValue = {
  accounts: OrganicAccount[];
  accountId: string;
  setAccountId: (id: string) => void;
  activeAccount?: OrganicAccount;
  activeInstagramProfile?: InstagramProfile;
  isLoading: boolean;
  error: string | null;
  hasAccounts: boolean;
};

export const GrowthSelectedAccountContext =
  createContext<GrowthSelectedAccountContextValue | null>(null);
