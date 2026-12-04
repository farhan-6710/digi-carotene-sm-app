import { useCallback } from "react";
import { useSearchParams } from "react-router";

import {
  RENEWAL_FILTER_PARAM,
  RENEWAL_FILTER_VALUE,
} from "@/features/clients-management/constants/clientAccount";

/** "Renewal in next 30 days" toggle, synced to `?renewal=30`. */
export function useClientsRenewalFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const renewalOnly = searchParams.get(RENEWAL_FILTER_PARAM) === RENEWAL_FILTER_VALUE;

  const setRenewalOnly = useCallback(
    (enabled: boolean) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (enabled) next.set(RENEWAL_FILTER_PARAM, RENEWAL_FILTER_VALUE);
          else next.delete(RENEWAL_FILTER_PARAM);
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return { renewalOnly, setRenewalOnly };
}
