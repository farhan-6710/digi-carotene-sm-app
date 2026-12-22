import { useCallback } from "react";

import { GROWTH_ACCOUNTS_UPDATED_EVENT } from "@/constants/growth/shared/growthAccountsEvents";
import { useWindowEvents } from "@/hooks/shared/useWindowEvents";

const EVENTS = [GROWTH_ACCOUNTS_UPDATED_EVENT];

/** Re-runs `reload` when growth accounts are added, edited or removed anywhere in the app. */
export function useGrowthAccountsUpdated(reload) {
  const onEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(EVENTS, onEvent);
}
