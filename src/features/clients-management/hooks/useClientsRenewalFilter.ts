import {
  RENEWAL_FILTER_PARAM,
  RENEWAL_FILTER_VALUE,
} from "@/features/clients-management/constants/clientAccount";
import { useUrlParam } from "@/shared/hooks/useUrlParam";

/** "Renewal in next 30 days" toggle, synced to `?renewal=30`. */
export function useClientsRenewalFilter() {
  const [renewal, setRenewal] = useUrlParam<string>(RENEWAL_FILTER_PARAM, "");
  return {
    renewalOnly: renewal === RENEWAL_FILTER_VALUE,
    setRenewalOnly: (enabled: boolean) => setRenewal(enabled ? RENEWAL_FILTER_VALUE : ""),
  };
}
