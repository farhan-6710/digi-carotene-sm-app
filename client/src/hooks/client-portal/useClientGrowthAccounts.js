import { useAuth } from "@/hooks/auth/useAuth";
import { useGrowthAccountsByClientId } from "@/hooks/growth/shared/useGrowthAccountsByClientId";

// Client portal: read-only view of the accounts the team linked to this client.
export function useClientGrowthAccounts() {
  const { clientId } = useAuth();
  return useGrowthAccountsByClientId(clientId);
}
