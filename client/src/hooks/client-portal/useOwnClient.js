import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchClientById } from "@/services/clients/clientsService";

// The signed-in client's own record. problem: why there is none. The page then shows only that text
export function useOwnClient() {
  const { clientId } = useAuth();

  // Fetch the client
  const clientQuery = useQuery({
    queryKey: QUERY_KEYS.CLIENT(clientId),
    queryFn: () => fetchClientById(clientId),
    enabled: Boolean(clientId),
  });

  let problem = null;
  if (!clientId) problem = "No client linked to your account.";
  else if (clientQuery.data === null) problem = "Your client record could not be found.";

  return { clientId, clientQuery, problem };
}
