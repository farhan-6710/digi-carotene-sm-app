import { useCallback } from "react";

import { GROWTH_ACCOUNTS_UPDATED_EVENT } from "@/features/growth-and-analytics/constants/shared/growthAccountsEvents";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";

const EVENTS = [GROWTH_ACCOUNTS_UPDATED_EVENT];

/** Re-runs `reload` when growth accounts are added, edited or removed anywhere in the app. */
export function useGrowthAccountsUpdated(reload: () => void | Promise<void>) {
  const onEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(EVENTS, onEvent);
}
