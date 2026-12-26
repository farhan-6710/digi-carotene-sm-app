import { PermissionLink } from "@/components/shared/PermissionLink";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";

// The client of a project or plan. The name opens their page for those who may see clients, and is only text for others
export function ClientNameLink({ clientId, name }) {
  if (!clientId || !name) return null;

  return (
    <PermissionLink permission="clients.read" to={buildClientDetailPath(clientId)}>
      {name}
    </PermissionLink>
  );
}
