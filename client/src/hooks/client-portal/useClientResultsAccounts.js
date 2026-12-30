import { useAuth } from "@/hooks/auth/useAuth";
import { useAccountsOfClient } from "@/hooks/results/shared/useAccountsOfClient";

// Client portal: read-only view of the accounts the team linked to this client.
export function useClientResultsAccounts() {
  const { clientId } = useAuth();
  return useAccountsOfClient(clientId);
}
